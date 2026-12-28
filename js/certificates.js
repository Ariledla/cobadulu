document.addEventListener('click', event => {
  // Interactive retro folder tabs in About section
  const tabTrigger = event.target.closest('[data-folder-tab]');
  if (tabTrigger) {
    const folder = tabTrigger.closest('.about-folder');
    const target = tabTrigger.dataset.folderTab;
    if (folder && target) {
      folder.querySelectorAll('.about-folder-tab').forEach(btn => {
        const active = btn.dataset.folderTab === target;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      folder.querySelectorAll('[data-folder-panel]').forEach(panel => {
        const active = panel.dataset.folderPanel === target;
        panel.classList.toggle('is-active', active);
        panel.hidden = !active;
      });
    }
    return;
  }

  // Certificate modal preview
  const button = event.target.closest('[data-certificate-preview]');
  if (!button) return;
  const section = button.closest('.certificates-section');
  const dialog = section?.querySelector('.certificate-dialog');
  if (!dialog) return;
  dialog.setAttribute('aria-label', button.dataset.certificatePreview + ' preview');
  dialog.showModal();
});
