(() => {
  const links = document.querySelectorAll('#whop-product-checkout, .subscribe[href^="https://whop.com/checkout/"]');
  const dialog = document.createElement('dialog');
  dialog.className = 'payment-dialog';
  dialog.setAttribute('aria-label', 'Whop checkout');
  dialog.innerHTML = `
    <form method="dialog"><button type="submit">Close</button></form>
    <p role="status"></p>
    <div class="payment-form"></div>`;
  document.body.append(dialog);

  const form = dialog.querySelector('.payment-form');
  const status = dialog.querySelector('[role="status"]');
  let loader;
  let activePlan;
  let timeout;

  window.frameworkCheckoutComplete = plan => {
    if (dialog.open && plan === activePlan) window.location.replace('thank-you.html');
  };

  dialog.addEventListener('close', () => {
    clearTimeout(timeout);
    activePlan = null;
    form.replaceChildren();
  });

  for (const link of links) {
    link.addEventListener('click', event => {
      event.preventDefault();
      const url = new URL(link.href);
      activePlan = url.pathname.split('/').pop();
      const checkout = document.createElement('div');
      checkout.dataset.whopCheckoutPlanId = activePlan;
      checkout.dataset.whopCheckoutTheme = 'dark';
      checkout.dataset.whopCheckoutOnComplete = 'frameworkCheckoutComplete';
      const email = url.searchParams.get('email');
      if (email) checkout.dataset.whopCheckoutPrefillEmail = email;
      status.textContent = 'Loading checkout…';
      form.replaceChildren(checkout);
      dialog.showModal();

      const failed = () => {
        status.textContent = 'Checkout could not load. Close this window and try again.';
      };
      timeout = setTimeout(failed, 20000);
      checkout.addEventListener('load', event => {
        if (event.target.tagName === 'IFRAME') {
          clearTimeout(timeout);
          status.textContent = '';
        }
      }, true);

      if (!loader) {
        loader = document.createElement('script');
        loader.src = 'https://js.whop.com/static/checkout/loader.js';
        loader.onerror = () => {
          loader.remove();
          loader = null;
          failed();
        };
        document.head.append(loader);
      }
    });
  }
})();
