/* ============================================================================
   PORTFOLIO SUPABASE CLIENT (LIGHTWEIGHT ZERO-DEPENDENCY REST + RPC)
   Connects Contact comments, Selected Work (M08) comments/likes, and global
   Footer visitor counter to Supabase PostgreSQL with RLS protection.
   ============================================================================ */
(() => {
  'use strict';

  const SUPABASE_URL = 'https://aborvpesaypyahsottwe.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_NCqbptu6z671ZFAr_mWJqA_cjzsGW_J';
  const TIMEOUT_MS = 9000;

  async function request(path, options = {}) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), TIMEOUT_MS) : null;
    try {
      const headers = {
        apikey: SUPABASE_KEY,
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {})
      };
      const res = await fetch(SUPABASE_URL + path, {
        method: options.method || 'GET',
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
        cache: 'no-store',
        signal: controller ? controller.signal : undefined
      });
      const text = await res.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = text;
      }
      if (!res.ok) {
        return {
          ok: false,
          status: res.status,
          code: data?.code || null,
          error: data?.message || data?.hint || `HTTP ${res.status}`
        };
      }
      return { ok: true, status: res.status, data };
    } catch (err) {
      return {
        ok: false,
        status: 0,
        code: 'NETWORK_ERROR',
        error: err?.name === 'AbortError' ? 'Request timed out' : String(err?.message || err)
      };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  window.PortfolioDB = {
    url: SUPABASE_URL,

    async fetchContactMessages() {
      const res = await request(
        '/rest/v1/contact_messages?select=id,name,initials,color,message,is_owner,is_pinned,created_at&order=is_pinned.desc,created_at.desc&limit=50'
      );
      if (!res.ok || !Array.isArray(res.data)) return { ok: false, rows: [], error: res.error };
      return {
        ok: true,
        rows: res.data.map(r => ({
          id: r.id,
          name: r.name,
          initials: r.initials,
          color: r.color,
          message: r.message,
          isOwner: Boolean(r.is_owner),
          pinned: Boolean(r.is_pinned),
          createdAt: r.created_at
        }))
      };
    },

    async insertContactMessage({ name, initials, color, message }) {
      const res = await request('/rest/v1/contact_messages', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: {
          name,
          initials,
          color,
          message,
          is_owner: false,
          is_pinned: false
        }
      });
      if (!res.ok) return res;
      const r = Array.isArray(res.data) ? res.data[0] : res.data;
      return {
        ok: true,
        row: r ? {
          id: r.id,
          name: r.name,
          initials: r.initials,
          color: r.color,
          message: r.message,
          isOwner: Boolean(r.is_owner),
          pinned: Boolean(r.is_pinned),
          createdAt: r.created_at
        } : null
      };
    },

    async fetchAllProjectsEngagement() {
      const [likesRes, commentsRes] = await Promise.all([
        request('/rest/v1/project_likes?select=project_id,likes'),
        request('/rest/v1/project_comments?select=id,project_id,name,initials,color,text,likes,is_owner,is_pinned,created_at&order=is_pinned.desc,created_at.desc&limit=150')
      ]);
      if (!likesRes.ok && !commentsRes.ok) {
        return { ok: false, byProject: {}, error: likesRes.error || commentsRes.error };
      }
      const byProject = {};
      const ensure = pid => {
        if (!byProject[pid]) byProject[pid] = { likes: 0, comments: [] };
        return byProject[pid];
      };
      if (likesRes.ok && Array.isArray(likesRes.data)) {
        for (const row of likesRes.data) {
          ensure(row.project_id).likes = Number(row.likes) || 0;
        }
      }
      if (commentsRes.ok && Array.isArray(commentsRes.data)) {
        for (const c of commentsRes.data) {
          ensure(c.project_id).comments.push({
            id: c.id,
            name: c.name,
            initials: c.initials,
            color: c.color,
            text: c.text,
            likes: Number(c.likes) || 0,
            isOwner: Boolean(c.is_owner),
            pinned: Boolean(c.is_pinned),
            createdAt: c.created_at
          });
        }
      }
      return { ok: true, byProject };
    },

    async insertProjectComment({ projectId, name, initials, color, text }) {
      const res = await request('/rest/v1/project_comments', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: {
          project_id: projectId,
          name,
          initials,
          color,
          text,
          likes: 0,
          is_owner: false,
          is_pinned: false
        }
      });
      if (!res.ok) return res;
      const c = Array.isArray(res.data) ? res.data[0] : res.data;
      return {
        ok: true,
        row: c ? {
          id: c.id,
          name: c.name,
          initials: c.initials,
          color: c.color,
          text: c.text,
          likes: Number(c.likes) || 0,
          isOwner: Boolean(c.is_owner),
          pinned: Boolean(c.is_pinned),
          createdAt: c.created_at
        } : null
      };
    },

    async toggleProjectLike(projectId, delta) {
      const res = await request('/rest/v1/rpc/toggle_project_like', {
        method: 'POST',
        body: { p_project_id: projectId, p_delta: delta >= 0 ? 1 : -1 }
      });
      if (!res.ok) return res;
      return { ok: true, likes: Number(res.data) || 0 };
    },

    async toggleCommentLike(commentId, delta) {
      const res = await request('/rest/v1/rpc/toggle_comment_like', {
        method: 'POST',
        body: { p_comment_id: Number(commentId), p_delta: delta >= 0 ? 1 : -1 }
      });
      if (!res.ok) return res;
      return { ok: true, likes: Number(res.data) || 0 };
    },

    async fetchVisitorCount() {
      const res = await request('/rest/v1/site_stats?select=count&key=eq.visitors&limit=1');
      if (!res.ok || !Array.isArray(res.data) || !res.data[0]) return { ok: false, count: null };
      return { ok: true, count: Number(res.data[0].count) || 0 };
    },

    async incrementVisitorCount() {
      const res = await request('/rest/v1/rpc/increment_visitor_count', {
        method: 'POST',
        body: {}
      });
      if (!res.ok) return { ok: false, count: null };
      return { ok: true, count: Number(res.data) || 1 };
    }
  };
})();
