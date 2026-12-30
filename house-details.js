(() => {
  const field = document.getElementById('dh-count');
  if (!field) return;
  const portion = document.getElementById('dh-bites');
  const result = document.getElementById('dh-total');
  const email = document.getElementById('dh-send');
  function updateEstimate() {
    const count = Number(field.value);
    const valid = Number.isInteger(count) && count >= 1 && count <= 9999;
    email.hidden = !valid;
    if (!valid) {
      result.textContent = 'Enter a whole number from 1 to 9,999.';
      email.removeAttribute('href');
      return;
    }
    const total = count * (portion ? Number(portion.value) : 7);
    const small = portion && total < 48;
    result.textContent = portion
      ? total.toLocaleString('en-US') + ' pieces' + (small ? ' · Ask about a smaller box.' : '')
      : 'From $' + total.toLocaleString('en-US');
    const subject = portion ? 'Custom dessert table' : 'Wedding cake consultation';
    const body = portion
      ? 'Could you quote ' + count + ' guests at ' + portion.value + ' bites each (' + total + ' pieces)?' + (small ? ' Could you suggest a smaller box?' : '')
      : 'Could we discuss a wedding cake for ' + count + ' slices?';
    email.href = 'mailto:deragroupllc@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent('Hello D’era House,\n' + body + '\nEvent date: \nVenue or pickup town: ');
  }
  field.addEventListener('input', updateEstimate);
  if (portion) portion.addEventListener('change', updateEstimate);
  updateEstimate();
})();
