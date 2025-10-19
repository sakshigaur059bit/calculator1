// Lightweight safe evaluator: only allow numbers, operators and parentheses
(function(){
  const display = document.getElementById('display');
  const subdisplay = document.getElementById('subdisplay');
  const themeToggle = document.getElementById('themeToggle');

  let expr = '';

  function render(){
    // When the expression is empty, show '0'. Otherwise, show the expression.
    display.textContent = expr || '0';
    // Add a non-breaking space to the subdisplay to maintain its height even when empty.
    subdisplay.innerHTML = '&nbsp;';
  }

  function safeEvaluate(s){
    // allow digits, spaces, parentheses, decimal point and + - * / %
    if(!/^[0-9+\-*/(). %\s]*$/.test(s)) throw new Error('Invalid characters');

    // disallow consecutive operators like ** or // or %= or unary that are unsafe
    if(/\*\*|\/\/|%\s*%/.test(s)) throw new Error('Invalid operator');

    // Basic sanity: balanced parentheses
    let balance=0;
    for(const ch of s){ if(ch==='(') balance++; if(ch===')') balance--; if(balance<0) throw new Error('Unbalanced parentheses') }
    if(balance!==0) throw new Error('Unbalanced parentheses')

    // Replace any accidental unicode math chars
    s = s.replace(/÷/g, '/').replace(/×/g, '*').replace(/−/g, '-');

    // Evaluate using Function in a restricted way
    // Only create a function that returns the expression; no other access
    try{
      // eslint-disable-next-line no-new-func
      const fn = new Function('return (' + s + ')');
      const result = fn();
      if(typeof result === 'number' && Number.isFinite(result)){
        // Round to 12 decimal places to avoid floating point inaccuracies
        return +parseFloat(result.toFixed(12));
      }
      throw new Error('Invalid result');
    }catch(e){ throw new Error('Error evaluating expression') }
  }

  // button wiring
  document.querySelectorAll('.keypad button').forEach(b=>{
    b.addEventListener('click', ()=>{
      const v = b.getAttribute('data-value');
      const action = b.getAttribute('data-action');
      
      if(action==='clear'){ expr=''; render(); return }
      if(action==='back'){ expr = expr.slice(0,-1); render(); return }
      if(action==='equals'){
        try{
          const res = safeEvaluate(expr||'0');
          // The previous expression is shown in the subdisplay
          subdisplay.textContent = expr || '0';
          // The result becomes the new expression
          expr = String(res);
          display.textContent = expr;
        }catch(err){ subdisplay.textContent = err.message }
        return
      }
      if(v){ expr += v; render(); }
    })
  })

  // keyboard support
  window.addEventListener('keydown', (e)=>{
    if(e.ctrlKey || e.metaKey) return;
    const key = e.key;
    if(key === 'Enter' || key === '='){
      e.preventDefault();
      document.querySelector('[data-action="equals"]').click();
      return;
    }
    if(key === 'Backspace'){
      e.preventDefault();
      document.querySelector('[data-action="back"]').click();
      return;
    }
    if(key === 'Escape'){
      e.preventDefault();
      document.querySelector('[data-action="clear"]').click();
      return;
    }
    // Allow numbers, operators, parentheses, and decimal point
    if(/^[0-9()+\-*/.%]$/.test(key) || key === '.'){
      expr += key; render();
    }
  })

  // theme
  function applyTheme(dark){
    document.documentElement.setAttribute('data-bs-theme', dark ? 'dark' : 'light');
    localStorage.setItem('calc-dark', dark? '1':'0');
  }
  themeToggle.addEventListener('change', ()=> applyTheme(themeToggle.checked));
  
  // On page load, apply the saved theme
  const isDarkMode = localStorage.getItem('calc-dark')==='1';
  applyTheme(isDarkMode);
  themeToggle.checked = isDarkMode;

  // initial render
  render();
})();
