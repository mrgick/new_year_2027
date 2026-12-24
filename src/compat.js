// CSS gap on flex layouts arrived later than grid gap (including Safari).
// Detect it without browser sniffing. The class is used only by CSS.
(function () {
  const flex = document.createElement('div');
  flex.style.cssText = 'position:absolute;visibility:hidden;display:flex;flex-direction:column;row-gap:1px;';
  flex.appendChild(document.createElement('div'));
  flex.appendChild(document.createElement('div'));
  document.body.appendChild(flex);
  if (flex.scrollHeight !== 1) document.documentElement.classList.add('no-flex-gap');
  document.body.removeChild(flex);
})();
