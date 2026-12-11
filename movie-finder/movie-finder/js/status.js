// ============================================
// VIEW HELPER: the loading / success / error box.
// Both pages use it, so it lives in one place.
// ============================================

export const updateStatus = (state, message) => {
    const statusBox = document.querySelector('#loading-status');

    statusBox.classList.remove('loading', 'success', 'error');
    statusBox.classList.add(state);
    statusBox.querySelector('.status-message').textContent = message;
};
