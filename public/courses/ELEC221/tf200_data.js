window.ELEC221_TF_BANK = [
  // ==================== PART A: TEXTBOOK & PAST EXAM CLASSICS (Q1 - Q75) ====================
  // Ch. 1: Signals & System Properties
  {
    id: 1, source: 'textbook', chapter: 'Ch.1', topic: 'System Properties',
    q: 'A system with input-output relationship $y(t) = x(2t - 1)$ is LTI.',
    q_zh: '輸入輸出關係為 $y(t) = x(2t - 1)$ 的系統是線性時不變（LTI）系統。',
    ans: 'F',
    rationale: 'While $y(t) = x(2t-1)$ is linear, it is NOT time-invariant: shifting the input $x(t-t_0)$ gives $x(2t - t_0 - 1)$, whereas shifting the output gives $y(t-t_0) = x(2t - 2t_0 - 1)$. (2024 Final Q1.1)',
    rationale_zh: '它是線性的，但「時間縮放 $2t$」會破壞時不變性：輸入先平移 $t_0$ 會變成 $x(2t-t_0-1)$，輸出平移 $t_0$ 則是 $x(2t-2t_0-1)$，兩者不相等。'
  },
  {
    id: 2, source: 'textbook', chapter: 'Ch.1', topic: 'System Properties',
    q: 'If a system is memoryless, then it must also be causal.',
    q_zh: '如果一個系統是無記憶的（Memoryless），那麼它必定也是因果的（Causal）。',
    ans: 'T',
    rationale: 'Memoryless means $y(t_0)$ depends only on $x(t_0)$, which is a subset of $\\{\\tau \\le t_0\\}$, so it never depends on future inputs $t > t_0$.',
    rationale_zh: '無記憶代表現在的輸出只看「現在」的輸入，完全不看「未來」，因此自動滿足因果性。'
  },
  {
    id: 3, source: 'textbook', chapter: 'Ch.1', topic: 'Energy & Power',
    q: 'Every nonzero periodic CT signal $x(t)$ has finite total energy $E_\\infty = \\int_{-\\infty}^{\\infty} |x(t)|^2 dt < \\infty$.',
    q_zh: '任何非零的週期連續時間信號 $x(t)$ 都具有有限的總能量 $E_\\infty < \\infty$。',
    ans: 'F',
    rationale: 'A nonzero periodic signal repeats forever with positive energy $E_T > 0$ per period, so $E_\\infty = \\sum_{k=-\\infty}^{\\infty} E_T = \\infty$. Periodic signals are power signals, not energy signals.',
    rationale_zh: '非零週期信號會無限重複，每個週期都有正能量，無窮多個週期加起來總能量必為無限大（它是功率信號）。'
  },
  {
    id: 4, source: 'textbook', chapter: 'Ch.1', topic: 'Energy & Power',
    q: 'If $x(t)$ is an energy signal, then $y(t) = x(2t - 5)$ is also an energy signal.',
    q_zh: '如果 $x(t)$ 是能量信號，那麼 $y(t) = x(2t - 5)$ 也是能量信號。',
    ans: 'T',
    rationale: 'Substituting $u = 2t - 5$ gives $E_y = \\int_{-\\infty}^{\\infty} |x(2t-5)|^2 dt = \\frac{1}{2} E_x < \\infty$.',
    rationale_zh: '平移不改變面積，時間壓縮 $2$ 倍只會讓總能量變成原本的 $1/2$，依然有限。'
  },
  {
    id: 5, source: 'textbook', chapter: 'Ch.1', topic: 'Invertibility',
    q: 'Every invertible system has a causal inverse.',
    q_zh: '每一個可逆系統（Invertible）都一定有一個因果的逆系統。',
    ans: 'F',
    rationale: 'Counterexample: the unit delay $y[n] = x[n-1]$ is causal and invertible, yet its inverse $x[n] = y[n+1]$ requires a future value and is non-causal.',
    rationale_zh: '反例：延遲器 $y[n]=x[n-1]$ 可逆，但它的逆系統是超前器 $x[n]=y[n+1]$，必須偷看未來，是非因果的。'
  },
  {
    id: 6, source: 'textbook', chapter: 'Ch.1', topic: 'Linearity',
    q: 'The system $y(t) = 2x(t) + 1$ is linear.',
    q_zh: '系統 $y(t) = 2x(t) + 1$ 是線性系統。',
    ans: 'F',
    rationale: 'Zero input $x(t)=0$ yields $y(t)=1 \\ne 0$, violating homogeneity $S\\{0\\}=0$. (It is affine / incrementally linear.)',
    rationale_zh: '「零輸入必須得零輸出」是線性的必要條件；此系統輸入 $0$ 卻吐出 $1$，所以非線性。'
  },
  {
    id: 7, source: 'textbook', chapter: 'Ch.1', topic: 'Memoryless',
    q: 'If $y(t) = x(t) + x(t - 1)$, the system is memoryless.',
    q_zh: '若系統為 $y(t) = x(t) + x(t - 1)$，則此系統是無記憶的。',
    ans: 'F',
    rationale: '$y(t)$ depends on the past input $x(t-1)$ at $t-1 \\ne t$, so it has memory.',
    rationale_zh: '輸出用到了 $1$ 秒前的過去輸入 $x(t-1)$，因此必須有記憶能力。'
  },
  {
    id: 8, source: 'textbook', chapter: 'Ch.1', topic: 'Symmetry',
    q: 'If $x(t)$ is real and odd, then its even part $x_e(t)$ is identically zero.',
    q_zh: '如果 $x(t)$ 是實奇函數，那麼它的偶部 $x_e(t)$ 恆為零。',
    ans: 'T',
    rationale: '$x_e(t) = \\frac{x(t) + x(-t)}{2} = \\frac{x(t) - x(t)}{2} = 0$.',
    rationale_zh: '奇函數滿足 $x(-t) = -x(t)$，代進偶部公式分子剛好抵消成 $0$。'
  },
  {
    id: 9, source: 'textbook', chapter: 'Ch.1', topic: 'Periodicity',
    q: 'If $x_1(t)$ and $x_2(t)$ are periodic with periods $T_1 = 2$ and $T_2 = \\pi$, their sum $x_1(t) + x_2(t)$ is periodic.',
    q_zh: '若 $x_1(t)$ 週期為 $2$，$x_2(t)$ 週期為 $\\pi$，則兩者相加 $x_1(t)+x_2(t)$ 仍為週期信號。',
    ans: 'F',
    rationale: 'A sum of two periodic signals is periodic only if $T_1 / T_2$ is rational; here $2/\\pi \\notin \\mathbb{Q}$.',
    rationale_zh: '兩個週期相除 $2/\\pi$ 是無理數，找不到共同的整數倍公倍數，所以疊加後永遠不會重複。'
  },
  {
    id: 10, source: 'textbook', chapter: 'Ch.1', topic: 'DT Periodicity',
    q: 'The DT signal $x[n] = \\cos\\left(\\frac{3\\pi}{4}n\\right) + \\sin(2n)$ is periodic.',
    q_zh: '離散時間信號 $x[n] = \\cos\\left(\\frac{3\\pi}{4}n\\right) + \\sin(2n)$ 是週期信號。',
    ans: 'F',
    rationale: 'While $\\cos(3\\pi n/4)$ has period $N_1 = 8$, $\\sin(2n)$ has $\\frac{\\omega_0}{2\\pi} = \\frac{1}{\\pi} \\notin \\mathbb{Q}$, so $\\sin(2n)$ is aperiodic.',
    rationale_zh: '第二項 $\\sin(2n)$ 的頻率除以 $2\\pi$ 為 $1/\\pi$（無理數），在離散時間下無法週期重複。'
  },
  {
    id: 11, source: 'textbook', chapter: 'Ch.1', topic: 'CT Periodicity',
    q: 'A signal $x(t) = \\cos(10t) + \\cos(10\\pi t)$ is periodic.',
    q_zh: '連續時間信號 $x(t) = \\cos(10t) + \\cos(10\\pi t)$ 是週期信號。',
    ans: 'F',
    rationale: '$T_1 = 2\\pi/10 = \\pi/5$ and $T_2 = 2\\pi/(10\\pi) = 1/5$. Their ratio $T_1/T_2 = \\pi \\notin \\mathbb{Q}$, so $x(t)$ is aperiodic.',
    rationale_zh: '兩者週期比為 $\\pi$（無理數），無法構成週期信號。'
  },
  {
    id: 12, source: 'textbook', chapter: 'Ch.1', topic: 'LTI Properties',
    q: 'A system $y(t) = x(3t)$ is linear and time-invariant.',
    q_zh: '系統 $y(t) = x(3t)$ 既是線性又是時不變系統。',
    ans: 'F',
    rationale: 'It is linear, but time-scaling $3t$ breaks time-invariance: $y_2(t) = x(3t - t_0) \\ne y_1(t - t_0) = x(3t - 3t_0)$.',
    rationale_zh: '凡是對時間軸做縮放 $x(at)$（$a \\ne 1$）的系統都會破壞時不變性。'
  },

  // Ch. 2: LTI Systems & Convolution
  {
    id: 13, source: 'textbook', chapter: 'Ch.2', topic: 'Impulse Response',
    q: 'If an LTI system has impulse response $h(t) = e^{2t}u(-t)$, it is BIBO stable and causal.',
    q_zh: '若 LTI 系統的脈衝響應為 $h(t) = e^{2t}u(-t)$，則此系統既穩定又因果。',
    ans: 'F',
    rationale: '$h(t)$ is nonzero for $t < 0$, so it is non-causal. (However, $\\int_{-\\infty}^{0} e^{2t}dt = 1/2 < \\infty$, so it IS BIBO stable.)',
    rationale_zh: '因為 $t < 0$ 時 $h(t) \\ne 0$，所以它是非因果的（儘管面積有限、是穩定的）。'
  },
  {
    id: 14, source: 'textbook', chapter: 'Ch.2', topic: 'Convolution',
    q: 'If $x(t) * h(t) = 0$ for all $t$, then either $x(t) \\equiv 0$ or $h(t) \\equiv 0$.',
    q_zh: '若對所有時間 $t$ 都有 $x(t) * h(t) = 0$，則必有 $x(t) \\equiv 0$ 或 $h(t) \\equiv 0$。',
    ans: 'F',
    rationale: 'Counterexample: let $X(j\\omega)$ and $H(j\\omega)$ have disjoint frequency supports (e.g., an ideal LPF with cutoff $1$ and $x(t)=\\cos(5t)$). Then $Y(j\\omega)=X(j\\omega)H(j\\omega)=0 \\implies x*h \\equiv 0$.',
    rationale_zh: '反例：頻率不重疊即可！例如高頻弦波 $\\cos(5t)$ 通過截止頻率為 $1$ 的理想低通濾波器，輸出恆為 $0$。'
  },
  {
    id: 15, source: 'textbook', chapter: 'Ch.2', topic: 'Step Response',
    q: 'For any LTI system, the unit step response $s(t)$ uniquely determines the impulse response $h(t)$.',
    q_zh: '對任何 LTI 系統而言，單位階躍響應 $s(t)$ 都可以唯一決定脈衝響應 $h(t)$。',
    ans: 'T',
    rationale: 'Since $s(t) = \\int_{-\\infty}^{t} h(\\tau)d\\tau$, differentiating gives $h(t) = \\frac{ds(t)}{dt}$ uniquely.',
    rationale_zh: '階躍響應是脈衝響應的積分，對 $s(t)$ 微分即可唯一還原 $h(t) = ds(t)/dt$。'
  },
  {
    id: 16, source: 'textbook', chapter: 'Ch.2', topic: 'Causality & Stability',
    q: 'If $h(t) = u(t) - u(t-1)$, the LTI system is both causal and BIBO stable.',
    q_zh: '若 $h(t) = u(t) - u(t-1)$，則此 LTI 系統既因果又 BIBO 穩定。',
    ans: 'T',
    rationale: '$h(t) = 0$ for $t < 0$ (causal) and $\\int_0^1 1\\,dt = 1 < \\infty$ (BIBO stable).',
    rationale_zh: '脈衝響應只在 $[0, 1]$ 有值（$t<0$ 為零 $\\to$ 因果；面積為 $1 < \\infty$ $\\to$ 穩定）。'
  },
  {
    id: 17, source: 'textbook', chapter: 'Ch.2', topic: 'Causality',
    q: 'A DT LTI system with impulse response $h[n] = (0.5)^n u[n+2]$ is causal.',
    q_zh: '脈衝響應為 $h[n] = (0.5)^n u[n+2]$ 的離散 LTI 系統是因果系統。',
    ans: 'F',
    rationale: '$h[-2] = 4 \\ne 0$ and $h[-1] = 2 \\ne 0$; causality requires $h[n] = 0$ for all $n < 0$.',
    rationale_zh: '在 $n = -2$ 與 $n = -1$ 時 $h[n]$ 不為零，代表系統對脈衝的反應「提早出現」，違反因果性。'
  },
  {
    id: 18, source: 'textbook', chapter: 'Ch.2', topic: 'BIBO Stability',
    q: 'Every causal LTI system is BIBO stable.',
    q_zh: '每一個因果的 LTI 系統都是 BIBO 穩定的。',
    ans: 'F',
    rationale: 'Counterexample: $h(t) = e^t u(t)$ is causal ($h(t)=0$ for $t<0$) yet $\\int_0^\\infty e^t dt = \\infty$ (unstable).',
    rationale_zh: '反例：$h(t) = e^t u(t)$ 雖然因果，但會隨時間指數爆炸發散，不穩定。'
  },
  {
    id: 19, source: 'textbook', chapter: 'Ch.2', topic: 'Step Response',
    q: 'If a causal LTI system has $h(t) = 0$ for $t < 0$, then its step response $s(t)$ must satisfy $s(t) = 0$ for $t < 0$.',
    q_zh: '若 LTI 系統滿足 $h(t) = 0$（$t < 0$），則其階躍響應 $s(t)$ 在 $t < 0$ 時必為 $0$。',
    ans: 'T',
    rationale: '$s(t) = \\int_{-\\infty}^{t} h(\\tau)d\\tau$. For $t < 0$, the integrand $h(\\tau) = 0$ on $(-\\infty, t)$, so $s(t) = 0$.',
    rationale_zh: '積分區間 $(-\\infty, t)$ 在 $t<0$ 時完全落在 $h(\\tau)=0$ 的區域內，所以積分必為 $0$。'
  },
  {
    id: 20, source: 'textbook', chapter: 'Ch.2', topic: 'Step Response',
    q: 'If a causal LTI system has step response $s(t) = (1 - e^{-3t})u(t)$, then $h(t) = 3e^{-3t}u(t)$.',
    q_zh: '若因果 LTI 系統的階躍響應為 $s(t) = (1 - e^{-3t})u(t)$，則 $h(t) = 3e^{-3t}u(t)$。',
    ans: 'T',
    rationale: '$h(t) = \\frac{ds(t)}{dt} = 3e^{-3t}u(t) + (1 - e^0)\\delta(t) = 3e^{-3t}u(t)$.',
    rationale_zh: '對 $s(t)$ 微分時，$t=0$ 處連續（$1 - e^0 = 0$），因此沒有 $\\delta(t)$ 項，直接得到 $3e^{-3t}u(t)$。'
  },
  {
    id: 21, source: 'textbook', chapter: 'Ch.2', topic: 'DT Stability',
    q: 'An LTI system with $h[n] = \\delta[n] - \\delta[n-1]$ is BIBO stable.',
    q_zh: '脈衝響應為 $h[n] = \\delta[n] - \\delta[n-1]$ 的 LTI 系統是 BIBO 穩定的。',
    ans: 'T',
    rationale: '$\\sum_{n=-\\infty}^{\\infty} |h[n]| = |1| + |-1| = 2 < \\infty$. (Every FIR filter is BIBO stable.)',
    rationale_zh: '有限長脈衝響應（FIR）的絕對值和只有有限項，必為有限數，必定穩定。'
  },

  // Ch. 3 & Ch. 4: CTFS & DTFS
  {
    id: 22, source: 'textbook', chapter: 'Ch.3', topic: 'CTFS Existence',
    q: 'The signal $x(t) = e^{-t}u(t)$ can be expressed as a Fourier series.',
    q_zh: '信號 $x(t) = e^{-t}u(t)$ 可以表示為傅立葉級數（CTFS）。',
    ans: 'F',
    rationale: '$x(t) = e^{-t}u(t)$ is aperiodic; only periodic signals have a Fourier series expansion. (2024 Final Q1.1)',
    rationale_zh: '只有「週期信號」才能展開成傅立葉級數；$e^{-t}u(t)$ 是非週期的，只能求傅立葉變換（CTFT）。'
  },
  {
    id: 23, source: 'textbook', chapter: 'Ch.3', topic: 'CTFS Symmetry',
    q: 'If $x(t)$ is real-valued and odd, then its CTFS coefficients satisfy $c_0 = 0$ and $\\operatorname{Re}(c_k) = 0$ for all $k$.',
    q_zh: '若 $x(t)$ 為實奇週期信號，則其 CTFS 係數滿足 $c_0 = 0$ 且所有 $\\operatorname{Re}(c_k) = 0$。',
    ans: 'T',
    rationale: 'Real $\\implies c_{-k} = c_k^*$; odd $\\implies c_{-k} = -c_k$. Thus $c_k^* = -c_k$, meaning $c_k$ is purely imaginary and $c_0 = 0$.',
    rationale_zh: '實信號有共軛對稱，奇函數有反對稱，兩者合起來強迫 $c_k$ 只能是純虛數（只含 $\\sin$ 項）。'
  },
  {
    id: 24, source: 'textbook', chapter: 'Ch.3', topic: 'Gibbs Phenomenon',
    q: 'Increasing the number of harmonics $N$ in a truncated CTFS eliminates the Gibbs overshoot at a step discontinuity.',
    q_zh: '在截斷的傅立葉級數中增加諧波數量 $N$，可以消除跳躍不連續點處的吉布斯過衝（Gibbs Overshoot）。',
    ans: 'F',
    rationale: 'The $\\approx 9\\%$ overshoot persists for all finite $N$; larger $N$ only compresses the overshoot closer to the discontinuity.',
    rationale_zh: '吉布斯過衝幅度永遠維持在跳躍高度的約 $9\%$，增加 $N$ 只會讓尖峰變窄、往懸崖邊擠過去。'
  },
  {
    id: 25, source: 'textbook', chapter: 'Ch.3', topic: 'CTFS Symmetry',
    q: 'If a periodic signal $x(t)$ satisfies half-wave symmetry $x(t + T/2) = -x(t)$, then all even-indexed CTFS coefficients $c_{2m}$ vanish.',
    q_zh: '若週期信號滿足半波對稱 $x(t+T/2) = -x(t)$，則所有偶數項 CTFS 係數 $c_{2m}$ 皆為零。',
    ans: 'T',
    rationale: 'Splitting the integral over $[0, T/2]$ and $[T/2, T]$ gives $c_k = \\frac{1 - e^{-jk\\pi}}{T}\\int_0^{T/2} x(t)e^{-jk\\omega_0 t}dt$, which is $0$ for even $k$.',
    rationale_zh: '後半週期剛好跟前半週期差一個負號，對偶次諧波積分時正負剛好完全抵消。'
  },
  {
    id: 26, source: 'textbook', chapter: 'Ch.3', topic: 'CTFS & RC Filter',
    q: 'For any real periodic CT signal, $|c_{-k}| = |c_k|$.',
    q_zh: '對任何實數週期連續時間信號，必有 $|c_{-k}| = |c_k|$。',
    ans: 'T',
    rationale: 'Since $x(t)$ is real, $c_{-k} = c_k^*$, and complex conjugation preserves magnitude: $|c_k^*| = |c_k|$.',
    rationale_zh: '實信號滿足 $c_{-k} = c_k^*$，共軛複數只改虛部正負號，不改變大小（模長）。'
  },
  {
    id: 27, source: 'textbook', chapter: 'Ch.3', topic: 'Dirichlet Conditions',
    q: 'A periodic CT signal $x(t)$ with a finite jump discontinuity cannot have a CTFS.',
    q_zh: '帶有有限高度跳躍不連續點的週期連續信號無法展開成 CTFS。',
    ans: 'F',
    rationale: 'Dirichlet conditions explicitly allow finitely many finite jump discontinuities per period (e.g., a square wave).',
    rationale_zh: 'Dirichlet 條件允許每週期有「有限個有限高度的跳躍」（例如方波就可以展開）。'
  },
  {
    id: 28, source: 'textbook', chapter: 'Ch.3', topic: 'RC Filter',
    q: 'In an RC low-pass filter $H(j\\omega) = \\frac{1}{1 + j\\omega RC}$, the magnitude at $\\omega = 1/(RC)$ is $-3\\,\\text{dB}$.',
    q_zh: '在 RC 低通濾波器 $H(j\\omega) = \\frac{1}{1+j\\omega RC}$ 中，當 $\\omega = 1/(RC)$ 時的增益約為 $-3\\,\\text{dB}$。',
    ans: 'T',
    rationale: '$|H(j\\omega_c)| = \\frac{1}{|1 + j|} = \\frac{1}{\\sqrt{2}}$, and $20\\log_{10}(1/\\sqrt{2}) \\approx -3.01\\,\\text{dB}$.',
    rationale_zh: '在截止頻率 $\\omega_c=1/(RC)$ 處，振幅衰減為 $1/\\sqrt{2} \\approx 0.707$，對應功率減半（$-3\\,\\text{dB}$）。'
  },
  {
    id: 29, source: 'textbook', chapter: 'Ch.4', topic: 'DTFS',
    q: 'Every periodic DT signal satisfies the Dirichlet conditions and has an exact finite-sum DTFS.',
    q_zh: '每一個週期離散時間信號都存在精確的有限項 DTFS 展開，沒有收斂問題。',
    ans: 'T',
    rationale: 'DTFS is a finite $N$-term linear combination over $k = 0, \\dots, N-1$, so there are no infinite-sum convergence issues.',
    rationale_zh: 'DTFS 只是 $N$ 項的有限求和（本質就是 $N\\times N$ 線性代數），永遠精確收斂。'
  },
  {
    id: 30, source: 'textbook', chapter: 'Ch.4', topic: 'DT Periodicity',
    q: 'The DT signal $x[n] = e^{j3n}$ is periodic with fundamental period $N = 2\\pi/3$.',
    q_zh: '離散信號 $x[n] = e^{j3n}$ 是週期信號，基波週期為 $N = 2\\pi/3$。',
    ans: 'F',
    rationale: 'DT periods must be positive integers. Since $\\frac{3}{2\\pi} \\notin \\mathbb{Q}$, $e^{j3n}$ is aperiodic.',
    rationale_zh: '離散週期必須是「正整數」，而且 $3/(2\\pi)$ 不是有理數，因此它根本不是週期信號！'
  },
  {
    id: 31, source: 'textbook', chapter: 'Ch.4', topic: 'DT Filters',
    q: 'A DT filter with $H(e^{j\\omega}) = \\frac{1}{1 + 0.8e^{-j\\omega}}$ is a low-pass filter.',
    q_zh: '頻率響應為 $H(e^{j\\omega}) = \\frac{1}{1 + 0.8e^{-j\\omega}}$ 的離散濾波器是低通濾波器。',
    ans: 'F',
    rationale: 'At $\\omega=0$, $|H(e^{j0})| = 1/1.8 \\approx 0.56$; at $\\omega=\\pi$, $|H(e^{j\\pi})| = 1/(1-0.8) = 5$. Thus it passes high frequencies (high-pass).',
    rationale_zh: '在低頻 $\\omega=0$ 增益只有 $0.56$，在高頻 $\\omega=\\pi$ 增益高達 $5$，所以是「高通濾波器」。'
  },
  {
    id: 32, source: 'textbook', chapter: 'Ch.4', topic: 'DTFS Properties',
    q: 'If $x[n]$ is periodic with period $N=6$ and DTFS coefficients $c_k$, then $y[n] = (-1)^n x[n]$ has DTFS coefficients $d_k = c_{k-3}$.',
    q_zh: '若週期 $N=6$ 的信號 $x[n]$ 係數為 $c_k$，則 $y[n] = (-1)^n x[n]$ 的係數為 $d_k = c_{k-3}$。',
    ans: 'T',
    rationale: '$(-1)^n = e^{j\\pi n} = e^{j 3 \\frac{2\\pi}{6} n}$, which shifts DTFS indices by $M = 3$: $d_k = c_{k-3}$.',
    rationale_zh: '因為 $(-1)^n = e^{j\\pi n}$ 剛好對應週期 $N=6$ 的第 $M=3$ 個諧波，乘上去等於頻譜平移 $3$ 格。'
  },
  {
    id: 33, source: 'textbook', chapter: 'Ch.4', topic: 'DTFS Uniqueness',
    q: 'If $x[n]$ is real and periodic with $N=7$, you must explicitly evaluate at least $4$ unique $c_k$ coefficients.',
    q_zh: '若實數離散信號週期為 $N=7$，至少需要明確計算出 $4$ 個獨立的 $c_k$ 係數。',
    ans: 'T',
    rationale: 'By conjugate symmetry $c_{7-k} = c_k^*$, evaluating $c_0, c_1, c_2, c_3$ determines $c_4=c_3^*, c_5=c_2^*, c_6=c_1^*$ ($\\lfloor 7/2 \\rfloor + 1 = 4$).',
    rationale_zh: '利用實信號共軛對稱 $c_{7-k}=c_k^*$，只要算出 $c_0, c_1, c_2, c_3$ 共 $4$ 個，剩下 $3$ 個直接取共軛即可。'
  },
  {
    id: 34, source: 'textbook', chapter: 'Ch.4', topic: 'DT FIR Stability',
    q: 'An FIR DT filter can be unstable.',
    q_zh: '有限脈衝響應（FIR）離散濾波器有可能不穩定。',
    ans: 'F',
    rationale: 'An FIR filter has finitely many nonzero impulse samples (each finite), so $\\sum |h[n]| < \\infty$ always holds.',
    rationale_zh: 'FIR 的脈衝響應只有有限個點（且各點有限），有限個有限數相加永遠小於無窮大，必穩定。'
  },

  // Ch. 5 & Ch. 6: CTFT, Magnitude-Phase, Bode & ODEs
  {
    id: 35, source: 'textbook', chapter: 'Ch.5', topic: 'CTFT Symmetry',
    q: 'If $x(t)$ is real-valued and even, then $X(j\\omega)$ is real-valued and even.',
    q_zh: '若 $x(t)$ 是實偶信號，則其 CTFT $X(j\\omega)$ 也是實偶函數。',
    ans: 'T',
    rationale: 'Real $\\implies X(-j\\omega)=X^*(j\\omega)$; even $\\implies X(-j\\omega)=X(j\\omega)$. Hence $X^*(j\\omega)=X(j\\omega) \\in \\mathbb{R}$ and even.',
    rationale_zh: '實數保證共軛對稱，偶函數保證左右對稱，兩者結合使得虛部為零，成為實偶函數。'
  },
  {
    id: 36, source: 'textbook', chapter: 'Ch.5', topic: 'CTFT Filtering',
    q: 'If $x(t) = \\cos(10t)$ passes through an ideal LPF with cutoff $\\omega_c = 5$, the output is $0$.',
    q_zh: '若 $\\cos(10t)$ 通過截止頻率 $\\omega_c = 5$ 的理想低通濾波器，輸出為 $0$。',
    ans: 'T',
    rationale: '$\\cos(10t)$ has impulses at $\\omega = \\pm 10$, which lie outside the passband $|\\omega| \\le 5$.',
    rationale_zh: '頻率 $\\pm 10$ 落在截止頻率 $\\pm 5$ 之外的阻帶，被濾波器完全歸零。'
  },
  {
    id: 37, source: 'textbook', chapter: 'Ch.5', topic: 'CTFT Existence',
    q: 'The CTFT of $x(t) = e^{2t}u(t)$ exists as a standard convergent integral on the $j\\omega$-axis.',
    q_zh: '信號 $x(t) = e^{2t}u(t)$ 的 CTFT 可以作為收斂積分存在於 $j\\omega$ 軸上。',
    ans: 'F',
    rationale: '$e^{2t}u(t)$ grows unbounded as $t \\to \\infty$, so $\\int_0^\\infty e^{2t}e^{-j\\omega t}dt$ diverges (requires Laplace transform with $\\operatorname{Re}(s)>2$).',
    rationale_zh: '$e^{2t}u(t)$ 往右爆炸發散，不滿足絕對可積條件，必須用 Laplace 變換（$\operatorname{Re}(s)>2$）才能處理。'
  },
  {
    id: 38, source: 'textbook', chapter: 'Ch.5', topic: 'Time-Frequency Localization',
    q: 'If $X(j\\omega) = 0$ for all $|\\omega| > 10$, then $x(t)$ cannot be time-limited unless $x(t) \\equiv 0$.',
    q_zh: '若 $X(j\\omega)$ 在 $|\\omega|>10$ 時恆為 $0$（頻帶受限），則除非 $x(t)\\equiv 0$，否則 $x(t)$ 不可能時域有限長。',
    ans: 'T',
    rationale: 'By the Paley-Wiener uncertainty principle, no nonzero signal can be simultaneously time-limited and band-limited.',
    rationale_zh: '這是信號處理的基本定理：非零信號無法同時在「時間」與「頻率」兩邊都截斷成有限寬度。'
  },
  {
    id: 39, source: 'textbook', chapter: 'Ch.6', topic: 'All-Pass Phase Shifter',
    q: 'A system with $H(j\\omega) = \\begin{cases} -2j, & \\omega > 0 \\\\ 2j, & \\omega \\le 0 \\end{cases}$ is an all-pass filter that applies a frequency shift to an input signal.',
    q_zh: '系統 $H(j\\omega)$ 在 $\\omega>0$ 為 $-2j$、$\\omega\\le 0$ 為 $2j$，是一個對輸入施加「頻率平移」的全通濾波器。',
    ans: 'F',
    rationale: 'Although $|H(j\\omega)| = 2$ (all-pass with gain $2$), it applies a $\\mp 90^\\circ$ PHASE shift, NOT a frequency shift! (2024 Final Q1.1)',
    rationale_zh: '經典 2024 期末考陷阱！LTI 系統根本不能改變頻率（只能改振幅跟相位），它施加的是 $\\pm 90^\\circ$ 的「相位偏移」，不是頻率平移。'
  },
  {
    id: 40, source: 'textbook', chapter: 'Ch.6', topic: 'CTFT Differentiation',
    q: 'Let $x(t) = e^{-|t|}$. The Fourier transform of $\\frac{dx(t)}{dt}$ is even.',
    q_zh: '設 $x(t) = e^{-|t|}$，則 $\\frac{dx(t)}{dt}$ 的傅立葉變換是偶函數。',
    ans: 'F',
    rationale: '$X(j\\omega) = \\frac{2}{1+\\omega^2}$ is even, so $\\mathcal{F}\\{x\'(t)\\} = j\\omega X(j\\omega) = \\frac{2j\\omega}{1+\\omega^2}$ is ODD, not even! (2024 Final Q1.1)',
    rationale_zh: '$x(t)$ 是偶函數，微分後 $x\'(t)$ 會變成「奇函數」，所以它的頻譜乘上 $j\\omega$ 後也變成奇函數（純虛奇函數）。'
  },
  {
    id: 41, source: 'textbook', chapter: 'Ch.6', topic: 'Linear Phase',
    q: 'A system with $H(j\\omega) = e^{-j5\\omega}$ distorts the shape of an input pulse $x(t)$.',
    q_zh: '頻率響應為 $H(j\\omega) = e^{-j5\\omega}$ 的系統會使輸入脈衝 $x(t)$ 發生波形失真。',
    ans: 'F',
    rationale: '$|H(j\\omega)| = 1$ and linear phase $\\angle H(j\\omega) = -5\\omega$ produces a pure distortionless delay $y(t) = x(t - 5)$.',
    rationale_zh: '振幅恆為 $1$ 且相位對 $\\omega$ 呈線性（$-5\\omega$），在時域就是單純延遲 $5$ 秒，波形完全不失真。'
  },
  {
    id: 42, source: 'textbook', chapter: 'Ch.6', topic: 'All-Pass Nonlinear Phase',
    q: 'If $|H(j\\omega)| = 1$ for all $\\omega$, then $y(t) = x(t - t_0)$ for some constant $t_0$.',
    q_zh: '只要對所有 $\\omega$ 都有 $|H(j\\omega)| = 1$，輸出就一定是輸入的純延遲 $y(t) = x(t - t_0)$。',
    ans: 'F',
    rationale: 'Distortionless delay requires BOTH $|H(j\\omega)| = 1$ AND linear phase $\\angle H(j\\omega) = -\\omega t_0$. Nonlinear phase (e.g., $\\frac{1-j\\omega}{1+j\\omega}$) causes phase distortion.',
    rationale_zh: '只有 $|H|=1$ 不夠，如果相位不是直線（非線性相位），不同頻率延遲時間不同，波形依然會扭曲失真！'
  },
  {
    id: 43, source: 'textbook', chapter: 'Ch.6', topic: '2nd-Order ODE',
    q: 'A second-order system $y\'\' + 6y\' + 9y = 9x$ is underdamped.',
    q_zh: '二階微分方程系統 $y\'\' + 6y\' + 9y = 9x$ 是欠阻尼（Underdamped）系統。',
    ans: 'F',
    rationale: '$\\omega_n = 3$ and $2\\zeta\\omega_n = 6 \\implies \\zeta = 1$, which is critically damped.',
    rationale_zh: '比對標準型：$\\omega_n = 3$，$2\\zeta(3) = 6 \\implies \\zeta = 1$，這是「臨界阻尼」。'
  },
  {
    id: 44, source: 'textbook', chapter: 'Ch.6', topic: 'Bode Plots',
    q: 'In Bode plots, a real zero at $\\omega_z$ adds $+20\\,\\text{dB/decade}$ to the magnitude slope above $\\omega_z$.',
    q_zh: '在波德圖（Bode Plot）中，位於 $\\omega_z$ 的實數零點會在 $\\omega > \\omega_z$ 處使斜率增加 $+20\\,\\text{dB/decade}$。',
    ans: 'T',
    rationale: '$20\\log_{10}|1 + j\\omega/\\omega_z| \\approx 20\\log_{10}(\\omega/\\omega_z)$ for $\\omega \\gg \\omega_z$, a slope of $+20\\,\\text{dB/dec}$.',
    rationale_zh: '分子項 $(1+j\\omega/\\omega_z)$ 在高頻時振幅正比於 $\\omega^1$，每十倍頻上升 $+20\\,\\text{dB}$。'
  },

  // Ch. 7 & Ch. 8: DTFT, Sampling & Aliasing
  {
    id: 45, source: 'textbook', chapter: 'Ch.7', topic: 'DTFT Periodicity',
    q: 'The Fourier spectrum of $x[n] = \\delta[n] + 2\\delta[n - 1]$ is periodic.',
    q_zh: '離散信號 $x[n] = \\delta[n] + 2\\delta[n - 1]$ 的傅立葉頻譜是週期性的。',
    ans: 'T',
    rationale: 'Its DTFT is $X(e^{j\\omega}) = 1 + 2e^{-j\\omega}$, and every DTFT satisfies $X(e^{j(\\omega + 2\\pi)}) = X(e^{j\\omega})$. (2024 Final Q1.1)',
    rationale_zh: '只要是離散信號的 DTFT，頻譜一定永遠以 $2\\pi$ 為週期重複！'
  },
  {
    id: 46, source: 'textbook', chapter: 'Ch.7', topic: 'DT Stability',
    q: 'Every causal DT LTI system described by a constant-coefficient difference equation is BIBO stable.',
    q_zh: '每一個由常係數差分方程描述的因果離散 LTI 系統都是 BIBO 穩定的。',
    ans: 'F',
    rationale: 'Counterexample: $y[n] - 2y[n-1] = x[n]$ has causal $h[n] = 2^n u[n]$, which is unbounded.',
    rationale_zh: '反例：$y[n] - 2y[n-1] = x[n]$ 的極點在 $z=2$（單位圓外），因果脈衝響應 $2^n u[n]$ 發散不穩定。'
  },
  {
    id: 47, source: 'textbook', chapter: 'Ch.8', topic: 'Sampling & Nyquist',
    q: 'A band-limited signal containing the frequency $\\omega = 200\\pi$ can be exactly reconstructed from its samples if they are taken $10^{-4}\\,\\text{s}$ apart.',
    q_zh: '一個包含頻率 $\\omega = 200\\pi$ 的頻帶受限信號，若每隔 $10^{-4}\\,\\text{s}$ 採樣一次，則可以從樣本中精確還原。',
    ans: '?',
    rationale: 'Insufficient information! Knowing the signal CONTAINS $\\omega = 200\\pi$ does not tell us its MAXIMUM frequency $\\omega_M$. If $\\omega_M > \\omega_s/2 = 10000\\pi$, aliasing occurs. (2024 Final Q1.1)',
    rationale_zh: '2024 期末考最經典的「資訊不足 (?)」考題！題目只說「包含」$200\\pi$，沒說 $200\\pi$ 是「最高頻率」；萬一裡面還藏著更高的頻率就會混疊！'
  },
  {
    id: 48, source: 'textbook', chapter: 'Ch.8', topic: 'DT Upsampling',
    q: 'Upsampling a DT signal by $N_U = 3$ causes aliasing if $\\omega_M > \\pi/3$.',
    q_zh: '將離散信號升採樣（Upsampling）$N_U = 3$ 倍時，若 $\\omega_M > \\pi/3$ 會發生混疊。',
    ans: 'F',
    rationale: 'Upsampling compresses the spectrum ($X(e^{j3\\omega})$) and creates spectral images, NEVER aliasing/overlap. Downsampling causes aliasing.',
    rationale_zh: '升採樣（補零）是把頻譜「壓縮」，只會讓複製品擠進來（影像），絕對不會撞車重疊（混疊只有降採樣才會發生）。'
  },
  {
    id: 49, source: 'textbook', chapter: 'Ch.8', topic: 'Zero-Order Hold',
    q: 'In zero-order hold (ZOH) interpolation, the output spectrum equals $X_p(j\\omega)$ multiplied by a sinc-shaped frequency response.',
    q_zh: '在零階保持（ZOH）內插中，輸出頻譜等於採樣頻譜 $X_p(j\\omega)$ 乘上一個 sinc 形的頻率響應。',
    ans: 'T',
    rationale: 'The ZOH impulse response is a causal rectangular pulse of width $T$, whose CTFT is $T e^{-j\\omega T/2} \\operatorname{sinc}(\\omega T/(2\\pi))$.',
    rationale_zh: 'ZOH 就是把每個脈衝拉平維持 $T$ 秒（方波脈衝響應），方波的傅立葉變換就是 $\\text{sinc}$。'
  },
  {
    id: 50, source: 'textbook', chapter: 'Ch.8', topic: 'DT Downsampling',
    q: 'Downsampling a DT signal with $\\omega_M = \\pi/2$ by $N_D = 3$ causes aliasing.',
    q_zh: '對一個最高頻率為 $\\omega_M = \\pi/2$ 的離散信號進行 $N_D = 3$ 倍降採樣會造成混疊。',
    ans: 'T',
    rationale: 'Alias-free downsampling requires $\\omega_M \\le \\pi/N_D = \\pi/3$. Since $\\pi/2 > \\pi/3$, replicas overlap.',
    rationale_zh: '降採樣不混疊的上限是 $\\pi/N_D = \\pi/3$，而 $\\pi/2$ 超過 $\\pi/3$，拉寬 $3$ 倍後必衝出 $\\pi$ 邊界造成混疊。'
  },
  {
    id: 51, source: 'textbook', chapter: 'Ch.8', topic: 'C/D & D/C Gain',
    q: 'In CT-to-DT-to-CT processing, the ideal D/C reconstruction low-pass filter must have passband gain $T$ to recover $x(t)$ without amplitude scaling error.',
    q_zh: '在連續-離散-連續（C/D $\\to$ D/C）處理鏈中，還原用的理想低通濾波器通帶增益必須設為 $T$ 才能還原正確振幅。',
    ans: 'T',
    rationale: 'Impulse-train sampling scales the spectrum by $1/T$, so the D/C LPF must multiply by $T$ to cancel it.',
    rationale_zh: '脈衝串採樣會讓頻譜高度縮水成 $1/T$ 倍，因此還原端濾波器必須乘回 $T$ 倍。'
  },

  // Ch. 9: Modulation, FDM, TDM, SSB
  {
    id: 52, source: 'textbook', chapter: 'Ch.9', topic: 'Envelope Detection',
    q: 'Asynchronous envelope detection requires the receiver to know the exact phase of the transmitter\'s carrier.',
    q_zh: '非同步包絡檢波（Envelope Detection）要求接收端必須精確知道發射端載波的相位。',
    ans: 'F',
    rationale: 'Envelope detection tracks the positive amplitude envelope $[A + x(t)]$, requiring NO carrier phase synchronization.',
    rationale_zh: '不用鎖相正是「非同步」包絡檢波的最大優點（只要加上直流載波讓包絡恆正即可）。'
  },
  {
    id: 53, source: 'textbook', chapter: 'Ch.9', topic: 'SSB Bandwidth',
    q: 'Single-sideband (SSB) modulation reduces the transmitted bandwidth of a real signal by $50\\%$ compared to DSB-AM.',
    q_zh: '相較於雙邊帶調幅（DSB-AM），單邊帶調變（SSB）可將實數信號所需的傳輸頻寬減少 $50\\%$。',
    ans: 'T',
    rationale: 'DSB occupies $2\\omega_M$; SSB filters out one redundant sideband and occupies only $\\omega_M$.',
    rationale_zh: '實信號的上下邊帶對稱且資訊完全重複，SSB 砍掉其中一半，頻寬直接從 $2\\omega_M$ 減半為 $\\omega_M$。'
  },
  {
    id: 54, source: 'textbook', chapter: 'Ch.9', topic: 'Synchronous Demodulation',
    q: 'In synchronous demodulation $w(t) = [x(t)\\cos(\\omega_c t)]\\cos(\\omega_c t + \\phi)$, a phase error $\\phi = \\pi/2$ produces zero baseband output after the LPF.',
    q_zh: '在同步解調中，若本地振盪器與發射端存在 $\\phi = \\pi/2$ 的相位差，低通濾波後基頻輸出將為零。',
    ans: 'T',
    rationale: 'The baseband term is $\\frac{1}{2}x(t)\\cos(\\phi)$; at $\\phi = \\pi/2$, $\\cos(\\pi/2) = 0$.',
    rationale_zh: '解調後的基頻分量會乘上 $\\cos(\\phi)$，當相位差 $90^\\circ$（正交）時，$\cos(\\pi/2)=0$ 導致信號完全消失。'
  },
  {
    id: 55, source: 'textbook', chapter: 'Ch.9', topic: 'Envelope Distortion',
    q: 'Envelope detection works without distortion for $y(t) = [A + x(t)]\\cos(\\omega_c t)$ even when $A < \\max|x(t)|$.',
    q_zh: '在 $y(t) = [A + x(t)]\\cos(\\omega_c t)$ 中，即使 $A < \\max|x(t)|$，包絡檢波器仍能無失真地還原 $x(t)$。',
    ans: 'F',
    rationale: 'When $A < \\max|x(t)|$ ($m > 1$), $A + x(t)$ becomes negative and the envelope $|A + x(t)|$ folds over (overmodulation distortion).',
    rationale_zh: '當 $A$ 不夠大時，$A+x(t)$ 會掉到負值，包絡檢波只能抓絕對值 $|A+x(t)|$，造成嚴重的過調變失真。'
  },

  // Ch. 10 & Ch. 11: Laplace, z-Transform & Feedback
  {
    id: 56, source: 'textbook', chapter: 'Ch.10', topic: 'Laplace ROC & Stability',
    q: 'If an LTI system has $H(s) = \\frac{1}{s - 3}$, it must be unstable.',
    q_zh: '若一個 LTI 系統的轉移函數為 $H(s) = \\frac{1}{s - 3}$，則此系統必定不穩定。',
    ans: 'F',
    rationale: 'If the system is left-sided ($\\ROC: \\operatorname{Re}(s) < 3$), the ROC contains the $j\\omega$-axis, so $h(t) = -e^{3t}u(-t)$ IS BIBO stable!',
    rationale_zh: '沒給 ROC 就不能斷言！若它是左側反因果系統（$\\operatorname{Re}(s)<3$），ROC 包含虛軸，反而是 BIBO 穩定的！'
  },
  {
    id: 57, source: 'textbook', chapter: 'Ch.10', topic: 'Finite-Duration ROC',
    q: 'A finite-duration nonzero signal $x(t)$ supported on $[0, 5]$ has a Laplace transform whose ROC is the entire $s$-plane.',
    q_zh: '只在有限區間 $[0, 5]$ 非零的連續信號 $x(t)$，其拉普拉斯變換的 ROC 是整個 $s$ 平面。',
    ans: 'T',
    rationale: '$\\int_0^5 |x(t)|e^{-\\sigma t}dt < \\infty$ for every finite $\\sigma \\in \\mathbb{R}$ (assuming $x(t)$ is integrable on $[0,5]$).',
    rationale_zh: '有限長且有界的積分在任何有限的 $\\sigma$ 下都不會發散，因此收斂域覆蓋整個 $s$ 平面。'
  },
  {
    id: 58, source: 'textbook', chapter: 'Ch.10', topic: 'Inverse Systems',
    q: 'If a causal LTI system has $H(s) = \\frac{s - 1}{s + 2}$, its inverse $H_{\\text{inv}}(s)$ is both causal and BIBO stable.',
    q_zh: '若因果系統 $H(s) = \\frac{s-1}{s+2}$，則其逆系統 $H_{\\text{inv}}(s)$ 也是因果且 BIBO 穩定的。',
    ans: 'F',
    rationale: '$H_{\\text{inv}}(s) = \\frac{s+2}{s-1}$ has a pole at $s = +1$ in the RHP, so it cannot be both causal and stable.',
    rationale_zh: '逆系統把原本的零點 $s=+1$ 變成極點！右半平面有極點的因果系統必定不穩定。'
  },
  {
    id: 59, source: 'textbook', chapter: 'Ch.10', topic: 'Minimum-Phase Inverse',
    q: 'If a causal LTI system has $H(s) = \\frac{s + 1}{s + 2}$, its inverse $H_{\\text{inv}}(s)$ is both causal and BIBO stable.',
    q_zh: '若因果系統 $H(s) = \\frac{s+1}{s+2}$，則其逆系統 $H_{\\text{inv}}(s)$ 也是因果且 BIBO 穩定的。',
    ans: 'T',
    rationale: '$H_{\\text{inv}}(s) = \\frac{s+2}{s+1}$ is proper ($\\deg N = \\deg D$) and its pole $s=-1$ lies strictly in the LHP.',
    rationale_zh: '分子分母同階且所有極點、零點都在左半平面，反過來之後極點還在左半平面且真分式，因果又穩定！'
  },
  {
    id: 60, source: 'textbook', chapter: 'Ch.10', topic: 'Improper Inverse',
    q: 'If a causal LTI system has $H(s) = \\frac{1}{s + 2}$, its inverse $H_{\\text{inv}}(s)$ is BIBO stable.',
    q_zh: '若因果系統 $H(s) = \\frac{1}{s+2}$，則其逆系統 $H_{\\text{inv}}(s)$ 是 BIBO 穩定的。',
    ans: 'F',
    rationale: '$H_{\\text{inv}}(s) = s + 2$ is improper (a differentiator), so a bounded step input $u(t)$ produces an unbounded impulse $\\delta(t)$.',
    rationale_zh: '逆系統是 $s+2$（含微分器），輸入有限階躍 $u(t)$ 會輸出無限高的脈衝 $\\delta(t)$，不滿足 BIBO 穩定。'
  },
  {
    id: 61, source: 'textbook', chapter: 'Ch.11', topic: 'z-Plane Stability',
    q: 'A causal DT LTI system with a pole at $z = -0.9$ is BIBO stable.',
    q_zh: '極點位於 $z = -0.9$ 的因果離散 LTI 系統是 BIBO 穩定的。',
    ans: 'T',
    rationale: '$|-0.9| = 0.9 < 1$, so the pole lies strictly inside the unit circle ($\\ROC: |z|>0.9$ contains $|z|=1$).',
    rationale_zh: '離散時間看「到原點的距離 $|z|$」，跟實部正負無關！$|-0.9| = 0.9 < 1$ 在單位圓內，非常穩定。'
  },
  {
    id: 62, source: 'textbook', chapter: 'Ch.11', topic: 'Feedback Tradeoffs',
    q: 'Adding negative feedback $G(s) = K > 0$ to a first-order low-pass amplifier $H(s) = \\frac{Ga}{s+a}$ increases its $-3\\,\\text{dB}$ bandwidth while decreasing its DC gain.',
    q_zh: '對一階低通放大器 $H(s)=\\frac{Ga}{s+a}$ 加上負反饋 $G(s)=K>0$，會增加頻寬但降低直流增益。',
    ans: 'T',
    rationale: '$Q(s) = \\frac{Ga}{s + a(1+GK)}$ has DC gain $\\frac{G}{1+GK} < G$ and bandwidth $a(1+GK) > a$ (Gain-Bandwidth Product $Ga$ is conserved!).',
    rationale_zh: '這是 2024 期末考 Part 2 核心考點：負反饋用直流增益換取 $(1+GK)$ 倍的頻寬與更快的反應速度。'
  },
  {
    id: 63, source: 'textbook', chapter: 'Ch.11', topic: 'Feedback Stabilization',
    q: 'An unstable causal system $H(s) = \\frac{1}{s - 1}$ can be internally stabilized by cascading it in open-loop with $H_2(s) = \\frac{s - 1}{s + 1}$.',
    q_zh: '不穩定的因果系統 $H(s)=\\frac{1}{s-1}$ 可以透過開環串聯 $H_2(s)=\\frac{s-1}{s+1}$ 消掉極點來達成內部穩定。',
    ans: 'F',
    rationale: 'Open-loop pole-zero cancellation is physically fragile (any tiny parameter mismatch leaves the RHP pole uncanceled, causing internal instability). Closed-loop feedback is required.',
    rationale_zh: '開環對消極零點在物理上極度脆弱（只要元件有 $0.001\\%$ 誤差，右半平面極點就沒消掉而爆炸），必須靠「閉環負反饋」把極點真正移走。'
  },
  {
    id: 64, source: 'textbook', chapter: 'Ch.11', topic: 'z-Transform ROC',
    q: 'If $X(z) = \\frac{1}{1 - 2z^{-1}}$ has $\\ROC: |z| < 2$, then its DTFT exists.',
    q_zh: '若 $X(z) = \\frac{1}{1 - 2z^{-1}}$ 的收斂域為 $|z| < 2$，則其 DTFT 存在。',
    ans: 'T',
    rationale: 'The unit circle $|z| = 1$ lies strictly inside $|z| < 2$, so $X(e^{j\\omega})$ converges (corresponding to $-2^n u[-n-1]$).',
    rationale_zh: '單位圓 $|z|=1$ 落在 $|z|<2$ 的收斂域裡面，因此 DTFT 存在（對應左側穩定序列）。'
  },
  {
    id: 65, source: 'textbook', chapter: 'Ch.11', topic: 'Positive Feedback',
    q: 'A positive-feedback interconnection of forward path $H(s)$ and feedback path $G(s)$ has closed-loop transfer function $\\frac{H(s)}{1 + G(s)H(s)}$.',
    q_zh: '前向路徑 $H(s)$ 與反饋路徑 $G(s)$ 構成的「正反饋」系統，其閉環轉移函數為 $\\frac{H(s)}{1 + G(s)H(s)}$。',
    ans: 'F',
    rationale: 'Positive feedback adds $G(s)Y(s)$ to $X(s)$, yielding $1 - G(s)H(s)$ in the denominator (negative feedback gives $1 + G(s)H(s)$).',
    rationale_zh: '負反饋分母才是 $1 + GH$；正反饋因為是相加，移項後分母會變成 $1 - GH$。'
  },

  // ==================== PART B: MIXED EXAM GAUNTLET (Q66 - Q100) ====================
  {
    id: 66, source: 'gauntlet', chapter: 'Ch.1', topic: 'Signal Transformations',
    q: 'To sketch $x(-t + 3)$ from $x(t)$, you can first reflect $x(t)$ across $t=0$ to get $x(-t)$, and then shift the result RIGHT by $3$.',
    q_zh: '要從 $x(t)$ 畫出 $x(-t+3)$，可以先對 $t=0$ 反轉得到 $x(-t)$，再把圖形往「右」平移 $3$ 個單位。',
    ans: 'T',
    rationale: 'Let $v(t) = x(-t)$. Shifting $v(t)$ right by $3$ replaces $t$ with $t-3$: $v(t-3) = x(-(t-3)) = x(-t+3)$. (Verify: $-t+3=0 \\implies t=+3$.)',
    rationale_zh: '先反轉得 $v(t)=x(-t)$，再往右移 $3$（$t\\to t-3$）確實是 $x(-(t-3))=x(-t+3)$！令括號為 $0$ 也是 $t=+3$。'
  },
  {
    id: 67, source: 'gauntlet', chapter: 'Ch.1', topic: 'System Properties',
    q: 'The DT system $y[n] = \\sum_{k=n-2}^{n+2} x[k]$ is linear and time-invariant.',
    q_zh: '離散系統 $y[n] = \\sum_{k=n-2}^{n+2} x[k]$ 是線性且時不變的。',
    ans: 'T',
    rationale: 'It is a 5-point symmetric moving average (FIR LTI with $h[n]=1$ for $|n|\\le 2$). (Note: it is non-causal, but still LTI!)',
    rationale_zh: '這是 $5$ 點對稱移動平均（常係數有限和），滿足線性與時不變性（雖然用到了未來點 $n+2$ 而非因果，但依然是 LTI）。'
  },
  {
    id: 68, source: 'gauntlet', chapter: 'Ch.1', topic: 'System Properties',
    q: 'The system $y(t) = |x(t)|$ is linear and invertible.',
    q_zh: '系統 $y(t) = |x(t)|$ 是線性且可逆的。',
    ans: 'F',
    rationale: 'Neither! $S\\{-x(t)\\} = |-x(t)| = |x(t)| \\ne -S\\{x(t)\\}$ (fails homogeneity and invertibility since $+1$ and $-1$ give the same output).',
    rationale_zh: '取絕對值既不線性（輸入變負號輸出沒變負號），也不可逆（分不出原本是 $+1$ 還是 $-1$）。'
  },
  {
    id: 69, source: 'gauntlet', chapter: 'Ch.1', topic: 'DT Scaling',
    q: 'If $x[n] = \\delta[n - 1]$, then $y[n] = x[2n]$ is identically zero for all $n \\in \\mathbb{Z}$.',
    q_zh: '若 $x[n] = \\delta[n - 1]$，則降採樣信號 $y[n] = x[2n]$ 對所有整數 $n$ 恆為零。',
    ans: 'T',
    rationale: 'For any integer $n$, $2n$ is even and can never equal $1$, so $x[2n] = \\delta[2n-1] = 0$ everywhere.',
    rationale_zh: '脈衝在奇數點 $n=1$，而 $x[2n]$ 只保留偶數索引的樣本，因此該脈衝直接被丟棄，結果恆為 $0$。'
  },
  {
    id: 70, source: 'gauntlet', chapter: 'Ch.1', topic: 'Power & Energy',
    q: 'The unit step signal $u(t)$ has infinite total energy and average power $P_\\infty = 1/2$.',
    q_zh: '單位階躍信號 $u(t)$ 的總能量為無窮大，且平均功率為 $P_\\infty = 1/2$。',
    ans: 'T',
    rationale: '$E_\\infty = \\int_0^\\infty 1\\,dt = \\infty$, while $P_\\infty = \\lim_{T\\to\\infty}\\frac{1}{2T}\\int_0^T 1\\,dt = \\lim_{T\\to\\infty}\\frac{T}{2T} = \\frac{1}{2}$.',
    rationale_zh: '在 $(-T, T)$ 區間內只有一半的時間（$0$ 到 $T$）高度為 $1$，所以平均功率剛好是 $1/2$。'
  },
  {
    id: 71, source: 'gauntlet', chapter: 'Ch.2', topic: 'Convolution Support',
    q: 'If $x(t)$ is nonzero only on $[1, 4]$ and $h(t)$ is nonzero only on $[-2, 3]$, then $y(t) = (x*h)(t)$ must be zero outside $[-1, 7]$.',
    q_zh: '若 $x(t)$ 只在 $[1, 4]$ 非零，且 $h(t)$ 只在 $[-2, 3]$ 非零，則卷積 $y(t) = (x*h)(t)$ 在 $[-1, 7]$ 之外必為零。',
    ans: 'T',
    rationale: 'Convolution support endpoints always add: $[a+c, b+d] = [1+(-2), 4+3] = [-1, 7]$.',
    rationale_zh: '有限長信號卷積後，左右端點直接相加：左端 $1+(-2)=-1$，右端 $4+3=7$。'
  },
  {
    id: 72, source: 'gauntlet', chapter: 'Ch.2', topic: 'Impulse Properties',
    q: '$\\int_{-\\infty}^{\\infty} \\cos(2t)\\delta(3t - 6)\\,dt = \\cos(4)$.',
    q_zh: '積分 $\\int_{-\\infty}^{\\infty} \\cos(2t)\\delta(3t - 6)\\,dt$ 等於 $\\cos(4)$。',
    ans: 'F',
    rationale: '$\\delta(3t - 6) = \\delta(3(t-2)) = \\frac{1}{3}\\delta(t-2)$, so the integral equals $\\frac{1}{3}\\cos(4)$ (missing the $1/3$ scaling factor!).',
    rationale_zh: '經典高頻陷阱！$\\delta(at) = \\frac{1}{|a|}\\delta(t)$，把 $3$ 提出來必須多除以 $3$，答案是 $\\frac{1}{3}\\cos(4)$。'
  },
  {
    id: 73, source: 'gauntlet', chapter: 'Ch.2', topic: 'LTI Cascade',
    q: 'If two LTI systems $S_1$ and $S_2$ are connected in series, reversing their order changes the overall impulse response.',
    q_zh: '兩個 LTI 系統 $S_1$ 與 $S_2$ 串聯時，交換兩者的前後順序會改變整體脈衝響應。',
    ans: 'F',
    rationale: 'For LTI systems, convolution is commutative: $h_1 * h_2 = h_2 * h_1$. (Order only matters if one system is NOT LTI.)',
    rationale_zh: '只要「兩個都是 LTI」，卷積滿足交換律，順序隨便換總結果完全一樣（只有其中一個非 LTI 時才不能換）。'
  },
  {
    id: 74, source: 'gauntlet', chapter: 'Ch.2', topic: 'Memoryless LTI',
    q: 'An LTI system is memoryless if and only if its impulse response has the form $h(t) = K\\delta(t)$ for some constant $K$.',
    q_zh: '一個 LTI 系統是無記憶的，若且唯若其脈衝響應為 $h(t) = K\\delta(t)$（$K$ 為常數）。',
    ans: 'T',
    rationale: 'If $h(t)=0$ for $t \\ne 0$ and is an LTI system, only $K\\delta(t)$ yields $y(t) = Kx(t)$.',
    rationale_zh: 'LTI 系統對現在的反應不能延遲或超前，只能集中於 $t=0$ 的常數倍脈衝，即單純的放大器 $y(t)=Kx(t)$。'
  },
  {
    id: 75, source: 'gauntlet', chapter: 'Ch.2', topic: 'Eigenfunctions',
    q: 'For any LTI system, the input $x(t) = \\cos(\\omega_0 t)$ is an eigenfunction of the system.',
    q_zh: '對任何 LTI 系統而言，實弦波輸入 $x(t) = \\cos(\\omega_0 t)$ 都是系統的特徵函數（Eigenfunction）。',
    ans: 'F',
    rationale: 'Complex exponentials $e^{j\\omega_0 t}$ are eigenfunctions ($\\to H(j\\omega_0)e^{j\\omega_0 t}$), whereas $\\cos(\\omega_0 t)$ generally undergoes a phase shift $\\cos(\\omega_0 t + \\angle H)$ which is not a scalar multiple of $\\cos(\\omega_0 t)$ unless $\\angle H = 0, \\pi$.',
    rationale_zh: '只有「複指數」$e^{j\\omega_0 t}$ 才是特徵函數；實數 $\\cos(\\omega_0 t)$ 經過系統後可能會變成 $\\cos(\\omega_0 t + \\theta)$（多了 $\\sin$ 分量），不是原函數的純常數倍！'
  },
  {
    id: 76, source: 'gauntlet', chapter: 'Ch.3', topic: 'CTFS Integration',
    q: 'If a periodic signal $x(t)$ has CTFS coefficients $c_k$, then $\\int_T x(t)\\,dt = 0$ implies $c_0 = 0$.',
    q_zh: '若週期信號 $x(t)$ 在一個週期內的積分 $\\int_T x(t)\\,dt = 0$，則其直流係數 $c_0 = 0$。',
    ans: 'T',
    rationale: '$c_0 = \\frac{1}{T}\\int_T x(t)dt = 0$.',
    rationale_zh: '$c_0$ 的定義就是一個週期內的平均值，總積分為 $0$ 則平均值必為 $0$。'
  },
  {
    id: 77, source: 'gauntlet', chapter: 'Ch.3', topic: 'CTFS Properties',
    q: 'Shifting a periodic CT signal in time ($x(t - t_0)$) changes the magnitude $|c_k|$ of its CTFS coefficients.',
    q_zh: '將週期連續信號做時間平移 $x(t - t_0)$ 會改變其傅立葉級數係數的大小 $|c_k|$。',
    ans: 'F',
    rationale: '$d_k = e^{-jk\\omega_0 t_0} c_k \\implies |d_k| = |e^{-jk\\omega_0 t_0}||c_k| = |c_k|$. Time shifting alters phase only.',
    rationale_zh: '時間平移只會在係數前面乘上單位長度的相位因子 $e^{-jk\\omega_0 t_0}$，各諧波的振幅大小完全不變。'
  },
  {
    id: 78, source: 'gauntlet', chapter: 'Ch.3', topic: 'Parseval',
    q: 'For $x(t) = 3 + 4\\cos(2t)$, the average power over one period is $3^2 + 4^2 = 25$.',
    q_zh: '信號 $x(t) = 3 + 4\\cos(2t)$ 在一個週期內的平均功率為 $3^2 + 4^2 = 25$。',
    ans: 'F',
    rationale: '$4\\cos(2t) = 2e^{j2t} + 2e^{-j2t}$, so $c_0=3, c_1=2, c_{-1}=2$. By Parseval, $P = 3^2 + 2^2 + 2^2 = 17$ (or $3^2 + 4^2/2 = 17$).',
    rationale_zh: '大陷阱！實弦波 $A\\cos(\\omega t)$ 的功率是 $\\frac{A^2}{2}$ 不是 $A^2$（因為要拆成 $c_1=A/2$ 與 $c_{-1}=A/2$），所以是 $9 + 16/2 = 17$。'
  },
  {
    id: 79, source: 'gauntlet', chapter: 'Ch.3', topic: 'RC High-Pass',
    q: 'A first-order RC high-pass filter with $H(j\\omega) = \\frac{j\\omega RC}{1 + j\\omega RC}$ passes DC ($\omega=0$) with gain $1$.',
    q_zh: '一階 RC 高通濾波器 $H(j\\omega) = \\frac{j\\omega RC}{1+j\\omega RC}$ 在直流（$\\omega=0$）處的增益為 $1$。',
    ans: 'F',
    rationale: 'At $\\omega = 0$, $H(j0) = 0$; high-pass filters block DC and pass high frequencies ($|H(j\\infty)| = 1$).',
    rationale_zh: '高通濾波器會把直流（$\\omega=0$）完全阻斷（$H(j0)=0$），只讓高頻通過。'
  },
  {
    id: 80, source: 'gauntlet', chapter: 'Ch.4', topic: 'DT Frequency Wrapping',
    q: 'The DT signal $x[n] = \\cos\\left(\\frac{11\\pi}{6}n\\right)$ oscillates faster than $y[n] = \\cos\\left(\\frac{\\pi}{2}n\\right)$.',
    q_zh: '離散信號 $x[n] = \\cos\\left(\\frac{11\\pi}{6}n\\right)$ 的振盪速度比 $y[n] = \\cos\\left(\\frac{\\pi}{2}n\\right)$ 更快。',
    ans: 'F',
    rationale: 'Wrapping $\\frac{11\\pi}{6}$ into $(-\\pi, \\pi]$ gives $\\frac{11\\pi}{6} - 2\\pi = -\\frac{\\pi}{6}$. Since $|\\pi/6| < |\\pi/2|$, $x[n]$ oscillates SLOWER than $y[n]$.',
    rationale_zh: '離散頻率要減掉 $2\\pi$ 看誰離 $0$ 比較遠：$11\\pi/6$ 等價於 $-\\pi/6$，比 $\\pi/2$ 慢多了！'
  },
  {
    id: 81, source: 'gauntlet', chapter: 'Ch.4', topic: 'DTFS',
    q: 'If $x[n]$ is a DT periodic signal with period $N=4$, then $c_{10} = c_2$.',
    q_zh: '若離散週期信號 $x[n]$ 的週期為 $N=4$，則其 DTFS 係數滿足 $c_{10} = c_2$。',
    ans: 'T',
    rationale: 'DTFS coefficients are periodic with period $N$: $c_{10} = c_{2 + 2(4)} = c_2$.',
    rationale_zh: 'DTFS 係數也是以 $N$ 為週期重複的：$10 \\equiv 2 \\pmod 4$，所以 $c_{10} = c_2$。'
  },
  {
    id: 82, source: 'gauntlet', chapter: 'Ch.4', topic: 'DT IIR Filter',
    q: 'A causal DT system $y[n] + 0.5y[n-1] = x[n]$ is an FIR filter.',
    q_zh: '因果離散系統 $y[n] + 0.5y[n-1] = x[n]$ 是一個有限脈衝響應（FIR）濾波器。',
    ans: 'F',
    rationale: 'Due to recursion ($y[n-1]$ term), $h[n] = (-0.5)^n u[n]$ has infinite duration (IIR filter).',
    rationale_zh: '只要輸出 $y[n]$ 依賴過去的輸出 $y[n-1]$（有反饋迴圈），脈衝響應就會無限拖尾，屬於 IIR。'
  },
  {
    id: 83, source: 'gauntlet', chapter: 'Ch.5', topic: 'CTFT Duality',
    q: 'If $x(t) = \\frac{\\sin(3t)}{\\pi t}$, then its CTFT $X(j\\omega)$ is nonzero only on $[-3, 3]$.',
    q_zh: '若 $x(t) = \\frac{\\sin(3t)}{\\pi t}$，則其連續傅立葉變換 $X(j\\omega)$ 只在 $[-3, 3]$ 區間內非零。',
    ans: 'T',
    rationale: 'By Formula Sheet CTFT pair, $\\frac{\\sin(Wt)}{\\pi t} \\leftrightarrow 1$ for $|\\omega| \\le W$, else $0$.',
    rationale_zh: '時域的 $\\text{sinc}$ 正是頻域理想低通方波，截止頻率為 $\\pm W = \\pm 3$。'
  },
  {
    id: 84, source: 'gauntlet', chapter: 'Ch.5', topic: 'CTFT Scaling',
    q: 'If $x(t) \\leftrightarrow X(j\\omega)$, then $x(3t) \\leftrightarrow \\frac{1}{3}X(j\\omega/3)$.',
    q_zh: '若 $x(t) \\leftrightarrow X(j\\omega)$，則 $x(3t) \\leftrightarrow \\frac{1}{3}X(j\\omega/3)$。',
    ans: 'T',
    rationale: 'Direct Formula Sheet CTFT time-scaling property: $x(at) \\leftrightarrow \\frac{1}{|a|}X(j\\omega/a)$. (Compressing time stretches frequency!)',
    rationale_zh: '時域壓縮 $3$ 倍，頻域會拉寬 $3$ 倍，且高度縮為 $1/3$（保持能量／面積比例）。'
  },
  {
    id: 85, source: 'gauntlet', chapter: 'Ch.5', topic: 'CTFT Multiplication',
    q: 'If $y(t) = x(t)c(t)$, then $Y(j\\omega) = X(j\\omega) * C(j\\omega)$.',
    q_zh: '若 $y(t) = x(t)c(t)$，則 $Y(j\\omega) = X(j\\omega) * C(j\\omega)$。',
    ans: 'F',
    rationale: 'Missing the $\\frac{1}{2\\pi}$ factor! The exact CTFT multiplication property is $Y(j\\omega) = \\frac{1}{2\\pi}(X * C)(j\\omega)$.',
    rationale_zh: '時域相乘等於頻域卷積，但前面「必須乘上 $\\frac{1}{2\\pi}$」，漏掉必扣分！'
  },
  {
    id: 86, source: 'gauntlet', chapter: 'Ch.5', topic: 'CTFT DC Value',
    q: 'For any signal $x(t)$ with CTFT $X(j\\omega)$, the value at $\\omega = 0$ equals $\\int_{-\\infty}^{\\infty} x(t)\\,dt$.',
    q_zh: '對任何有 CTFT 的信號 $x(t)$，其頻譜在 $\\omega = 0$ 處的值 $X(j0)$ 等於時域總面積 $\\int_{-\\infty}^{\\infty} x(t)\\,dt$。',
    ans: 'T',
    rationale: 'Setting $\\omega = 0$ in $X(j\\omega) = \\int_{-\\infty}^{\\infty} x(t)e^{-j\\omega t}dt$ yields $X(j0) = \\int_{-\\infty}^{\\infty} x(t)\\,dt$.',
    rationale_zh: '把 $\\omega=0$ 代入定義式，$e^0 = 1$，就得到時域積分總面積——考場上超好用的驗算捷徑！'
  },
  {
    id: 87, source: 'gauntlet', chapter: 'Ch.6', topic: 'Bode Plots',
    q: 'A causal system with $H(j\\omega) = \\frac{100}{(1 + j\\omega/10)^2}$ has high-frequency roll-off slope $-40\\,\\text{dB/decade}$.',
    q_zh: '系統 $H(j\\omega) = \\frac{100}{(1+j\\omega/10)^2}$ 在高頻區的波德圖斜率為 $-40\\,\\text{dB/decade}$。',
    ans: 'T',
    rationale: 'There is a double pole ($2$ poles) at $\\omega = 10$, contributing $2 \\times (-20) = -40\\,\\text{dB/dec}$ for $\\omega \\gg 10$.',
    rationale_zh: '分母是平方（兩個重極點），每個極點貢獻 $-20\\,\\text{dB/dec}$，總共就是 $-40\\,\\text{dB/dec}$。'
  },
  {
    id: 88, source: 'gauntlet', chapter: 'Ch.6', topic: '2nd-Order Systems',
    q: 'For a 2nd-order system with fixed $\\omega_n$, increasing $\\zeta$ from $0.2$ to $1.0$ eliminates step-response overshoot.',
    q_zh: '對於固定自然頻率 $\\omega_n$ 的二階系統，把阻尼比 $\\zeta$ 從 $0.2$ 調高到 $1.0$ 可以消除階躍響應的過衝。',
    ans: 'T',
    rationale: '$\\zeta=0.2 < 1$ is underdamped (overshoots); $\\zeta=1.0$ is critically damped (fastest response without overshoot).',
    rationale_zh: '$\\zeta<1$ 會像彈簧一樣過衝振盪；調到 $\\zeta=1$ 臨界阻尼剛好完全消除過衝。'
  },
  {
    id: 89, source: 'gauntlet', chapter: 'Ch.6', topic: '1st-Order Systems',
    q: 'A causal 1st-order system $\\tau y\'(t) + y(t) = x(t)$ with $\\tau = -2$ is BIBO stable.',
    q_zh: '因果一階系統 $\\tau y\'(t) + y(t) = x(t)$ 當 $\\tau = -2$ 時是 BIBO 穩定的。',
    ans: 'F',
    rationale: '$H(s) = \\frac{1}{-2s+1}$ has a pole at $s = +1/2 > 0$ (RHP), so $h(t) = -\\frac{1}{2}e^{t/2}u(t)$ grows unbounded.',
    rationale_zh: '$\\tau < 0$ 會讓因果脈衝響應變成指數成長 $e^{t/|\\tau|}$，極點跑到右半平面而發散不穩定。'
  },
  {
    id: 90, source: 'gauntlet', chapter: 'Ch.7', topic: 'DTFT & Parseval',
    q: 'The total energy of $x[n] = \\frac{\\sin(\\pi n / 2)}{\\pi n}$ is $\\sum_{n=-\\infty}^{\\infty} |x[n]|^2 = \\frac{1}{2}$.',
    q_zh: '信號 $x[n] = \\frac{\\sin(\\pi n/2)}{\\pi n}$ 的總能量 $\\sum_{n=-\\infty}^{\\infty} |x[n]|^2$ 等於 $\\frac{1}{2}$。',
    ans: 'T',
    rationale: '$X(e^{j\\omega}) = 1$ on $[-\\pi/2, \\pi/2]$. By DTFT Parseval, $E = \\frac{1}{2\\pi}\\int_{-\\pi/2}^{\\pi/2} 1\\,d\\omega = \\frac{\\pi}{2\\pi} = \\frac{1}{2}$.',
    rationale_zh: '用 DTFT 帕塞瓦爾定理：頻域矩形面積 $\\pi$ 除以 $2\\pi$ 直接秒殺得到 $1/2$！'
  },
  {
    id: 91, source: 'gauntlet', chapter: 'Ch.7', topic: 'DTFT Decimation',
    q: 'If $h[n]$ is an ideal DT LPF with cutoff $\\pi/4$, then $h_b[n] = h[4n]$ has frequency response $H_b(e^{j\\omega}) = \\frac{1}{4}$ for all $\\omega$.',
    q_zh: '若 $h[n]$ 是截止頻率為 $\\pi/4$ 的理想低通濾波器，則抽取後的 $h_b[n]=h[4n]$ 的頻率響應對所有 $\\omega$ 恆為 $\\frac{1}{4}$。',
    ans: 'T',
    rationale: 'Stretching $[-\\pi/4, \\pi/4]$ by $4$ fills the entire $[-\\pi, \\pi]$ interval seamlessly with height $1/4$ (no overlap, no gaps!).',
    rationale_zh: '把寬度 $[-\\pi/4, \\pi/4]$ 拉寬 $4$ 倍剛好鋪滿整個 $[-\\pi, \\pi]$，高度縮為 $1/4$，變成全通衰減器！'
  },
  {
    id: 92, source: 'gauntlet', chapter: 'Ch.8', topic: 'Sampling Theorem',
    q: 'Sampling $x(t) = \\cos(10\\pi t)$ at $f_s = 10\\,\\text{Hz}$ satisfies the strict Nyquist condition $\\omega_s > 2\\omega_M$.',
    q_zh: '以 $f_s = 10\\,\\text{Hz}$ 對 $x(t) = \\cos(10\\pi t)$ 採樣，滿足嚴格的奈奎斯特條件 $\\omega_s > 2\\omega_M$。',
    ans: 'F',
    rationale: '$\\cos(10\\pi t)$ has $f_M = 5\\,\\text{Hz}$, so $f_s = 10 = 2 f_M$ (equality, NOT strictly greater! Critical sampling of $\\sin(10\\pi t)$ at $t=0.1n$ yields all zeros!).',
    rationale_zh: '這是一個經典邊界陷阱：$f_s = 2 f_M$ 只是「剛好等於」，沒有嚴格大於！如果輸入是 $\\sin(10\\pi t)$，每個採樣點剛好都踩在 $0$ 上無法還原。'
  },
  {
    id: 93, source: 'gauntlet', chapter: 'Ch.8', topic: 'Aliasing',
    q: 'If $x(t) = \\sin(900 t)$ is sampled at $\\omega_s = 800\\,\\text{rad/s}$ and passed through an ideal LPF with cutoff $400\\,\\text{rad/s}$ (gain $T$), the output is $\\sin(100 t)$.',
    q_zh: '若將 $\\sin(900t)$ 以 $\\omega_s = 800$ 採樣並通過截止頻率 $400$、增益 $T$ 的理想低通濾波器，輸出為 $\\sin(100t)$。',
    ans: 'T',
    rationale: 'Impulse at $+900$ shifts by $-800$ to $+100$, and $-900$ shifts by $+800$ to $-100$ (no sign flip!). Thus $\\sin(100t)$ is recovered.',
    rationale_zh: '$900 - 800 = +100$（正頻率移到正頻率，沒有負號反轉），因此還原出 $\\sin(100t)$。'
  },
  {
    id: 94, source: 'gauntlet', chapter: 'Ch.8', topic: 'Aliasing Sign Flip',
    q: 'If $x(t) = \\sin(700 t)$ is sampled at $\\omega_s = 800\\,\\text{rad/s}$ and passed through an ideal LPF with cutoff $400\\,\\text{rad/s}$ (gain $T$), the output is $+\\sin(100 t)$.',
    q_zh: '若將 $\\sin(700t)$ 以 $\\omega_s = 800$ 採樣並通過截止頻率 $400$、增益 $T$ 的理想低通濾波器，輸出為 $+\\sin(100t)$。',
    ans: 'F',
    rationale: '$700 - 800 = -100 < 0$! The $+700$ impulse folds into $-100$ and the $-700$ impulse folds into $+100$, flipping the sign of $\\sin$ to $-\\sin(100t)$!',
    rationale_zh: '負號反轉陷阱！$700 - 800 = -100$，原本的正頻率跑去負邊、負頻率跑去正邊，奇函數 $\\sin$ 會翻轉成 $-\\sin(100t)$！'
  },
  {
    id: 95, source: 'gauntlet', chapter: 'Ch.9', topic: 'AM Modulation',
    q: 'If $x(t)$ is band-limited to $10\\,\\text{rad/s}$ and modulated by $\\cos(50t)$, the resulting signal $y(t) = x(t)\\cos(50t)$ is band-limited to $60\\,\\text{rad/s}$.',
    q_zh: '若 $x(t)$ 頻寬限制在 $10\\,\\text{rad/s}$，乘上 $\\cos(50t)$ 調變後，所得信號的最高頻率為 $60\\,\\text{rad/s}$。',
    ans: 'T',
    rationale: 'Modulating shifts $[-10, 10]$ to $[50-10, 50+10] = [40, 60]$ (and $[-60, -40]$), so $\\omega_{\\max} = 60\\,\\text{rad/s}$.',
    rationale_zh: '頻譜搬移到 $\\pm 50$ 左右兩側各寬 $10$，最高頻率就是 $50 + 10 = 60$。'
  },
  {
    id: 96, source: 'gauntlet', chapter: 'Ch.9', topic: 'DT AM',
    q: 'In DT, modulating $x[n]$ ($\\omega_M = \\pi/3$) by $\\cos(0.8\\pi n)$ causes spectral overlap across $\\omega = \\pi$.',
    q_zh: '在離散時間中，把 $\\omega_M = \\pi/3$ 的信號乘上 $\\cos(0.8\\pi n)$ 會造成頻譜在 $\\omega=\\pi$ 處發生重疊混疊。',
    ans: 'T',
    rationale: 'No-wrap condition in DT AM requires $\\omega_c + \\omega_M \\le \\pi$. Here $0.8\\pi + 0.333\\pi = 1.133\\pi > \\pi$, so upper sidebands wrap across $\\pm\\pi$ and collide.',
    rationale_zh: 'DT 調變不能超過 $\\pi$：$0.8\\pi + \\pi/3 > \\pi$，超出 $\\pi$ 的部分會從另一側折回來撞在一起！'
  },
  {
    id: 97, source: 'gauntlet', chapter: 'Ch.10', topic: 'Laplace ROC',
    q: 'If $H(s)$ has 2 poles at $s = -1$ and $s = +2$, and the system is known to be BIBO stable, then $H(s)$ must be non-causal.',
    q_zh: '若 $H(s)$ 有兩個極點 $s=-1$ 與 $s=+2$，且已知系統為 BIBO 穩定，則此系統必定是非因果的。',
    ans: 'T',
    rationale: 'BIBO stability requires the ROC to contain $\\operatorname{Re}(s)=0$, forcing the ROC to be the strip $-1 < \\operatorname{Re}(s) < 2$ (two-sided, hence non-causal).',
    rationale_zh: '極點夾在 $-1$ 和 $+2$ 之間，要包含虛軸 $\\operatorname{Re}(s)=0$ 就只能選中間的條帶 $-1 < \\operatorname{Re}(s) < 2$（雙邊非因果）。'
  },
  {
    id: 98, source: 'gauntlet', chapter: 'Ch.10', topic: 'Laplace Poles & Zeros',
    q: 'Adding a zero at $s = +5$ (in the RHP) to a causal, stable system $H(s)$ makes $H(s)$ unstable.',
    q_zh: '在一個因果穩定的系統 $H(s)$ 中加入位於右半平面的零點 $s=+5$，會使 $H(s)$ 變得不穩定。',
    ans: 'F',
    rationale: 'BIBO stability depends ONLY on pole locations (and ROC), NOT zeros! (A RHP zero only prevents the INVERSE system $1/H(s)$ from being causal and stable.)',
    rationale_zh: '穩定性只看「極點」跟 ROC，零點就算在右半平面也不影響原系統穩定性（只會影響逆系統的穩定性）。'
  },
  {
    id: 99, source: 'gauntlet', chapter: 'Ch.11', topic: 'z-Transform',
    q: 'The $z$-transform of $x[n] = \\delta[n - 3]$ converges for all $z \\in \\mathbb{C}$ except $z = 0$.',
    q_zh: '$x[n] = \\delta[n - 3]$ 的 $z$ 變換在整個複平面上都收斂，除了 $z = 0$ 之外。',
    ans: 'T',
    rationale: '$X(z) = z^{-3} = 1/z^3$, which is finite for all $z \\ne 0$ (and undefined at $z = 0$).',
    rationale_zh: '正延遲對應 $z^{-3} = 1/z^3$，只要分母 $z \\ne 0$ 都收斂。'
  },
  {
    id: 100, source: 'gauntlet', chapter: 'Ch.11', topic: 'Feedback Stabilization',
    q: 'For an unstable plant $H(s) = \\frac{1}{s - 3}$ with negative feedback $G(s) = K$, the closed-loop system is causal and stable iff $K > 3$.',
    q_zh: '不穩定系統 $H(s)=\\frac{1}{s-3}$ 加上負反饋 $G(s)=K$ 後，閉環系統因果且穩定的充要條件為 $K > 3$。',
    ans: 'T',
    rationale: '$Q(s) = \\frac{1}{s - 3 + K}$ has its pole at $s = 3 - K$, which lies in the LHP ($\\operatorname{Re}(s) < 0$) iff $K > 3$.',
    rationale_zh: '閉環轉移函數分母為 $s - 3 + K$，要讓極點 $s = 3 - K < 0$ 回到左半平面，必須 $K > 3$。'
  },
  // ==================== Q101 - Q150 ====================
  {
    id: 101, source: 'gauntlet', chapter: 'Ch.1', topic: 'System Properties',
    q: 'The system $y(t) = x(t)\\cos(10t)$ is linear and causal.',
    q_zh: '系統 $y(t) = x(t)\\cos(10t)$ 是線性且因果的系統。',
    ans: 'T',
    rationale: 'Multiplying by $\\cos(10t)$ is linear ($S\\{ax_1+bx_2\\} = a y_1 + b y_2$) and memoryless (hence causal), though it is NOT time-invariant.',
    rationale_zh: '乘上 $\\cos(10t)$ 滿足疊加性（線性）且只用到當下輸入（無記憶 $\\implies$ 因果），只是因為係數隨時間變而「非時不變」。'
  },
  {
    id: 102, source: 'gauntlet', chapter: 'Ch.1', topic: 'Invertibility',
    q: 'The system $y[n] = x[n] + x[n-1]$ is invertible.',
    q_zh: '系統 $y[n] = x[n] + x[n-1]$ 是可逆的（Invertible）。',
    ans: '?',
    rationale: 'Insufficient information on the domain! Over all two-sided bounded signals, $x[n] = (-1)^n$ gives $y[n] = 0$ (not invertible!). Over causal signals ($x[n]=0$ for $n<0$), $x[n] = y[n] - x[n-1]$ recursively recovers $x[n]$ uniquely.',
    rationale_zh: '取決於信號定義域！若沒限制因果（可雙邊延伸），輸入 $(-1)^n$ 跟輸入 $0$ 都會讓輸出變成 $0$（不可逆）；若限定 $x[n]=0$ ($n<0$) 則可遞迴還原。'
  },
  {
    id: 103, source: 'gauntlet', chapter: 'Ch.1', topic: 'Even & Odd',
    q: 'The product of two odd signals is an even signal.',
    q_zh: '兩個奇函數信號相乘，結果是一個偶函數信號。',
    ans: 'T',
    rationale: 'Let $z(t) = x(t)y(t)$ with $x(-t)=-x(t), y(-t)=-y(t)$. Then $z(-t) = (-x(t))(-y(t)) = x(t)y(t) = z(t)$.',
    rationale_zh: '負負得正：$z(-t) = (-x(t))(-y(t)) = z(t)$，所以是偶函數。'
  },
  {
    id: 104, source: 'gauntlet', chapter: 'Ch.1', topic: 'Time Reversal',
    q: 'If a causal system is followed by a time-reversal block $y(t) = w(-t)$, the overall system is still causal.',
    q_zh: '若一個因果系統後面串接一個時間反轉方塊 $y(t) = w(-t)$，整體系統仍然是因果的。',
    ans: 'F',
    rationale: 'At $t = -1$, $y(-1) = w(1)$, which depends on the input at $t = 1 > -1$ (future!). Thus time reversal destroys causality.',
    rationale_zh: '反轉會把未來搬到過去：在 $t=-1$ 時會用到 $t=+1$ 的輸入，破壞因果性。'
  },
  {
    id: 105, source: 'gauntlet', chapter: 'Ch.1', topic: 'BIBO Stability',
    q: 'The system $y(t) = e^{x(t)}$ is BIBO stable.',
    q_zh: '非線性系統 $y(t) = e^{x(t)}$ 是 BIBO 穩定的。',
    ans: 'T',
    rationale: 'If $|x(t)| \\le B_x < \\infty$, then $|y(t)| = e^{x(t)} \\le e^{B_x} < \\infty$ for all $t$. (BIBO stability does NOT require linearity!)',
    rationale_zh: '只要 $|x(t)| \\le B_x$，輸出永遠被限制在 $e^{B_x}$ 以內！BIBO 穩定性不要求系統線性。'
  },
  {
    id: 106, source: 'gauntlet', chapter: 'Ch.2', topic: 'Convolution',
    q: 'The convolution of two causal signals $x(t)$ and $h(t)$ must be zero for $t < 0$.',
    q_zh: '兩個因果信號（$t<0$ 時為零）做卷積，結果在 $t < 0$ 時必為零。',
    ans: 'T',
    rationale: '$x(\\tau)h(t-\\tau)$ is nonzero only if $\\tau \\ge 0$ AND $t - \\tau \\ge 0$, which requires $t \\ge \\tau \\ge 0$.',
    rationale_zh: '兩者都在 $t=0$ 之後才開始，端點相加 $0+0=0$，因此輸出也不會在 $t<0$ 出現。'
  },
  {
    id: 107, source: 'gauntlet', chapter: 'Ch.2', topic: 'DT Convolution',
    q: 'If $x[n]$ has length $5$ and $h[n]$ has length $4$, then $y[n] = x[n] * h[n]$ has at most $8$ nonzero samples.',
    q_zh: '若 $x[n]$ 有 $5$ 個非零樣本、$h[n]$ 有 $4$ 個非零樣本，則 $x[n]*h[n]$ 最多有 $8$ 個非零樣本。',
    ans: 'T',
    rationale: 'In DT, convolving length-$L_1$ and length-$L_2$ sequences yields length $L_1 + L_2 - 1 = 5 + 4 - 1 = 8$.',
    rationale_zh: '離散卷積長度公式：$L_1 + L_2 - 1 = 5 + 4 - 1 = 8$。'
  },
  {
    id: 108, source: 'gauntlet', chapter: 'Ch.2', topic: 'Impulse Sifting',
    q: 'For any continuous function $f(t)$, $f(t)\\delta(t - 2) = f(2)\\delta(t - 2)$.',
    q_zh: '對任何在 $t=2$ 連續的函數 $f(t)$，都有 $f(t)\\delta(t-2) = f(2)\\delta(t-2)$。',
    ans: 'T',
    rationale: 'Because $\\delta(t-2) = 0$ everywhere except $t = 2$, multiplying by $f(t)$ collapses to the constant weight $f(2)$ at $t = 2$.',
    rationale_zh: '脈衝只在 $t=2$ 有值，乘上任何函數都只看它在 $t=2$ 那一點的高度 $f(2)$。'
  },
  {
    id: 109, source: 'gauntlet', chapter: 'Ch.2', topic: 'Stability',
    q: 'An LTI system with impulse response $h(t) = \\frac{1}{1 + t^2}$ is BIBO stable.',
    q_zh: '脈衝響應為 $h(t) = \\frac{1}{1 + t^2}$ 的 LTI 系統是 BIBO 穩定的。',
    ans: 'T',
    rationale: '$\\int_{-\\infty}^{\\infty} \\frac{1}{1+t^2}dt = \\big[\\arctan(t)\\big]_{-\\infty}^{\\infty} = \\pi < \\infty$.',
    rationale_zh: '$1/(1+t^2)$ 的積分剛好是 $\\arctan(t)$，從 $-\\infty$ 積到 $+\\infty$ 等於 $\\pi < \\infty$，絕對可積！'
  },
  {
    id: 110, source: 'gauntlet', chapter: 'Ch.2', topic: 'Stability',
    q: 'An LTI system with impulse response $h(t) = \\frac{\\sin(2t)}{\\pi t}$ (ideal LPF) is BIBO stable.',
    q_zh: '理想低通濾波器 $h(t) = \\frac{\\sin(2t)}{\\pi t}$ 是 BIBO 穩定的。',
    ans: 'F',
    rationale: 'Although $h(t)$ is square-integrable (finite energy), $\\int_{-\\infty}^{\\infty} \\left|\\frac{\\sin(2t)}{\\pi t}\\right|dt = \\infty$ (harmonic-series decay $1/t$), so it is NOT BIBO stable!',
    rationale_zh: '經典陷阱！$\\text{sinc}(t)$ 的面積因為正負相消才有限，但加了絕對值 $\\int |\\sin(2t)/(\\pi t)|dt = \\infty$（像調合級數 $1/n$ 發散），所以理想低通濾波器「不是」BIBO 穩定的！'
  },
  {
    id: 111, source: 'gauntlet', chapter: 'Ch.3', topic: 'CTFS',
    q: 'If $x(t)$ is periodic with period $T$, then $x(t)$ is also periodic with period $3T$.',
    q_zh: '若 $x(t)$ 以 $T$ 為週期，則 $3T$ 也是 $x(t)$ 的一個週期（非基波週期）。',
    ans: 'T',
    rationale: '$x(t + 3T) = x(t + 2T) = x(t + T) = x(t)$ for all $t$.',
    rationale_zh: '週期的任何正整數倍 $kT$ 依然會讓信號重複，只是「基波週期」特指最小的那個 $T_0$。'
  },
  {
    id: 112, source: 'gauntlet', chapter: 'Ch.3', topic: 'CTFS',
    q: 'If $x(t) = 1 + \\cos(2t) + \\sin(3t)$, then $x(t)$ has CTFS fundamental frequency $\\omega_0 = 1\\,\\text{rad/s}$.',
    q_zh: '信號 $x(t) = 1 + \\cos(2t) + \\sin(3t)$ 的基波角頻率為 $\\omega_0 = 1\\,\\text{rad/s}$。',
    ans: 'T',
    rationale: '$\\gcd(2, 3) = 1\\,\\text{rad/s}$ (fundamental period $T_0 = \\operatorname{lcm}(\\pi, 2\\pi/3) = 2\\pi$).',
    rationale_zh: '頻率 $2$ 和 $3$ 的最大公因數是 $1\\,\\text{rad/s}$（對應週期 $2\\pi$）。'
  },
  {
    id: 113, source: 'gauntlet', chapter: 'Ch.3', topic: 'CTFS',
    q: 'Differentiating a periodic CT signal $x(t)$ amplifies its high-frequency CTFS coefficients relative to low-frequency ones.',
    q_zh: '對週期連續信號 $x(t)$ 微分，會相對於低頻而言「放大」高頻的 CTFS 係數。',
    ans: 'T',
    rationale: 'Differentiation multiplies $c_k$ by $jk\\omega_0$, scaling magnitude by $|k|\\omega_0$ (emphasizing larger $|k|$).',
    rationale_zh: '微分在頻域等於乘上 $jk\\omega_0$，諧波次數 $|k|$ 越高被放大的倍數越大。'
  },
  {
    id: 114, source: 'gauntlet', chapter: 'Ch.3', topic: 'RC Filter',
    q: 'A series RC low-pass filter with $R = 1\\,\\text{k}\\Omega$ and $C = 1\\,\\mu\\text{F}$ has cutoff frequency $\\omega_c = 1000\\,\\text{rad/s}$.',
    q_zh: '由 $R=1\\,\\text{k}\\Omega$ 與 $C=1\\,\\mu\\text{F}$ 組成的 RC 低通濾波器，其截止角頻率為 $\\omega_c = 1000\\,\\text{rad/s}$。',
    ans: 'T',
    rationale: '$\\omega_c = \\frac{1}{RC} = \\frac{1}{(10^3)(10^{-6})} = 10^3 = 1000\\,\\text{rad/s}$.',
    rationale_zh: '$RC = 10^3 \\times 10^{-6} = 10^{-3}\\,\\text{s}$，倒數就是 $1000\\,\\text{rad/s}$。'
  },
  {
    id: 115, source: 'gauntlet', chapter: 'Ch.4', topic: 'DTFS',
    q: 'For $x[n] = \\cos\\left(\\frac{4\\pi}{6}n\\right)$, the fundamental period is $N = 6$.',
    q_zh: '信號 $x[n] = \\cos\\left(\\frac{4\\pi}{6}n\\right)$ 的基波週期為 $N = 6$。',
    ans: 'F',
    rationale: 'Always reduce the fraction first! $\\frac{4\\pi/6}{2\\pi} = \\frac{2}{6} = \\frac{1}{3}$, so the fundamental period is $N = 3$, not $6$.',
    rationale_zh: '一定要先約分！$\frac{4\pi/6}{2\pi} = \frac{1}{3}$，所以最小正整數基波週期是 $N=3$！'
  },
  {
    id: 116, source: 'gauntlet', chapter: 'Ch.4', topic: 'DTFS',
    q: 'The DT signal $x[n] = (-1)^n$ has fundamental frequency $\\omega_0 = \\pi$ and fundamental period $N = 2$.',
    q_zh: '離散信號 $x[n] = (-1)^n$ 的基波頻率為 $\\omega_0 = \\pi$，基波週期為 $N = 2$。',
    ans: 'T',
    rationale: '$(-1)^n = e^{j\\pi n} = e^{j\\frac{2\\pi}{2}n}$, repeating every $2$ samples.',
    rationale_zh: '序列 $[1, -1, 1, -1, \\dots]$ 每 $2$ 格重複一次，對應 $\\omega_0 = \\pi$。'
  },
  {
    id: 117, source: 'gauntlet', chapter: 'Ch.4', topic: 'DT Filters',
    q: 'A 3-point moving average $y[n] = \\frac{1}{3}(x[n] + x[n-1] + x[n-2])$ completely blocks the highest DT frequency $\\omega = \\pi$? Wait: test $x[n] = (-1)^n$: $y[n] = \\frac{1}{3}((-1)^n - (-1)^n + (-1)^n) = \\frac{1}{3}(-1)^n \\ne 0$. So does it block $\\omega = \\pi$?',
    q_zh: '三點移動平均濾波器 $y[n] = \\frac{1}{3}(x[n] + x[n-1] + x[n-2])$ 會將最高離散頻率 $\\omega = \\pi$ 完全阻斷為 $0$。',
    ans: 'F',
    rationale: 'At $\\omega = \\pi$, $H(e^{j\\pi}) = \\frac{1}{3}(1 - 1 + 1) = \\frac{1}{3} \\ne 0$! (Only a 2-point average $\\frac{1}{2}(x[n]+x[n-1])$ blocks $\\omega = \\pi$; 3-point blocks $\\omega = \\pm 2\\pi/3$.)',
    rationale_zh: '代進 $x[n]=(-1)^n$ 就知道：$(1 - 1 + 1)/3 = 1/3 \\ne 0$，沒有歸零！（兩點平均才會完全阻斷 $\\omega=\\pi$，三點平均阻斷的是 $\\pm 2\\pi/3$。）'
  },
  {
    id: 118, source: 'gauntlet', chapter: 'Ch.5', topic: 'CTFT',
    q: 'The CTFT of $x(t) = 1$ is $X(j\\omega) = \\delta(\\omega)$.',
    q_zh: '常數信號 $x(t) = 1$ 的連續傅立葉變換為 $X(j\\omega) = \\delta(\\omega)$。',
    ans: 'F',
    rationale: 'Missing $2\\pi$! The exact Formula Sheet pair is $1 \\longleftrightarrow 2\\pi\\delta(\\omega)$.',
    rationale_zh: '漏了 $2\\pi$！公式表標準轉換對是 $1 \\leftrightarrow 2\\pi\\delta(\\omega)$。'
  },
  {
    id: 119, source: 'gauntlet', chapter: 'Ch.5', topic: 'CTFT',
    q: 'If $x(t)$ is real and odd, then $X(j\\omega)$ is purely imaginary and odd.',
    q_zh: '若 $x(t)$ 為實奇函數，則其 CTFT $X(j\\omega)$ 必為純虛奇函數。',
    ans: 'T',
    rationale: '$\\int_{-\\infty}^{\\infty} x(t)[\\cos(\\omega t) - j\\sin(\\omega t)]dt = -j\\int_{-\\infty}^{\\infty} x(t)\\sin(\\omega t)dt$, which is purely imaginary and odd in $\\omega$.',
    rationale_zh: '實部積分 $x(t)\\cos(\\omega t)$ 是奇函數積分為 $0$，只剩虛部 $-j\\int x(t)\\sin(\\omega t)dt$，是純虛奇函數。'
  },
  {
    id: 120, source: 'gauntlet', chapter: 'Ch.5', topic: 'CTFT',
    q: 'If $x(t) \\leftrightarrow X(j\\omega)$, then $x(t - 2)e^{j3t} \\leftrightarrow e^{-j2(\\omega - 3)}X(j(\\omega - 3))$.',
    q_zh: '若 $x(t) \\leftrightarrow X(j\\omega)$，則 $x(t-2)e^{j3t}$ 的 CTFT 為 $e^{-j2(\\omega-3)}X(j(\\omega-3))$。',
    ans: 'T',
    rationale: 'First time-shift $x(t-2) \\leftrightarrow e^{-j2\\omega}X(j\\omega)$, then frequency-shift ($\\omega \\to \\omega - 3$) to get $e^{-j2(\\omega-3)}X(j(\\omega-3))$.',
    rationale_zh: '先做時移乘 $e^{-j2\\omega}$，再做頻移把所有 $\\omega$ 換成 $(\\omega - 3)$，完全正確！'
  },
  {
    id: 121, source: 'gauntlet', chapter: 'Ch.5', topic: 'CTFT Parseval',
    q: 'By CTFT Parseval\'s theorem, $\\int_{-\\infty}^{\\infty} |x(t)|^2 dt = \\int_{-\\infty}^{\\infty} |X(j\\omega)|^2 d\\omega$.',
    q_zh: '根據 CTFT 帕塞瓦爾定理，$\\int_{-\\infty}^{\\infty} |x(t)|^2 dt = \\int_{-\\infty}^{\\infty} |X(j\\omega)|^2 d\\omega$。',
    ans: 'F',
    rationale: 'Missing the $\\frac{1}{2\\pi}$ factor on the frequency-domain integral: $\\int |x(t)|^2 dt = \\frac{1}{2\\pi}\\int |X(j\\omega)|^2 d\\omega$.',
    rationale_zh: '角頻率 $\\omega$ 積分前面一定要除以 $2\\pi$！'
  },
  {
    id: 122, source: 'gauntlet', chapter: 'Ch.6', topic: 'Bode Plots',
    q: 'At the corner frequency $\\omega = p$ of a single real pole $\\frac{1}{1 + j\\omega/p}$, the phase is $-45^\\circ$.',
    q_zh: '單一實數極點 $\\frac{1}{1 + j\\omega/p}$ 在轉折頻率 $\\omega = p$ 處的相位為 $-45^\\circ$。',
    ans: 'T',
    rationale: '$\\angle\\left(\\frac{1}{1 + j1}\\right) = -\\arctan(1) = -45^\\circ$.',
    rationale_zh: '代入 $\\omega = p$ 得到 $1/(1+j)$，相角為 $-\\arctan(1) = -45^\\circ$。'
  },
  {
    id: 123, source: 'gauntlet', chapter: 'Ch.6', topic: '2nd-Order ODE',
    q: 'For a causal 2nd-order system $y\'\' + 2\\zeta\\omega_n y\' + \\omega_n^2 y = \\omega_n^2 x$, the DC gain ($\\omega=0$) is always $1$.',
    q_zh: '二階標準型系統 $y\'\' + 2\\zeta\\omega_n y\' + \\omega_n^2 y = \\omega_n^2 x$ 的直流增益（$\\omega=0$）恆為 $1$。',
    ans: 'T',
    rationale: '$H(j0) = \\frac{\\omega_n^2}{0 + 0 + \\omega_n^2} = 1$ (provided $\\omega_n \\ne 0$).',
    rationale_zh: '令 $j\\omega = 0$，分子分母都只剩 $\\omega_n^2$，相除恆為 $1$。'
  },
  {
    id: 124, source: 'gauntlet', chapter: 'Ch.6', topic: '2nd-Order ODE',
    q: 'If a causal 2nd-order system has complex conjugate poles $s = -2 \\pm j5$, it is overdamped.',
    q_zh: '若因果二階系統具有共軛複數極點 $s = -2 \\pm j5$，則它是過阻尼（Overdamped）系統。',
    ans: 'F',
    rationale: 'Complex conjugate poles ($\\zeta < 1$) produce sinusoidal oscillation in the step response, meaning the system is UNDERDAMPED.',
    rationale_zh: '只要極點帶有虛部（共軛複極點），階躍響應就會振盪，屬於「欠阻尼」（過阻尼是兩個相異負實根）。'
  },
  {
    id: 125, source: 'gauntlet', chapter: 'Ch.7', topic: 'DTFT',
    q: 'The DTFT of $x[n] = (1/2)^n u[n]$ is $X(e^{j\\omega}) = \\frac{1}{1 - 0.5e^{-j\\omega}}$.',
    q_zh: '$x[n] = (1/2)^n u[n]$ 的 DTFT 為 $X(e^{j\\omega}) = \\frac{1}{1 - 0.5e^{-j\\omega}}$。',
    ans: 'T',
    rationale: '$\\sum_{n=0}^{\\infty} (0.5e^{-j\\omega})^n = \\frac{1}{1 - 0.5e^{-j\\omega}}$ since $|0.5e^{-j\\omega}| = 0.5 < 1$.',
    rationale_zh: '公比絕對值小於 $1$ 的無窮等比級數直接套用 $\\frac{1}{1-r}$。'
  },
  {
    id: 126, source: 'gauntlet', chapter: 'Ch.7', topic: 'DTFT',
    q: 'The DTFT of $x[n] = 2^n u[n]$ exists on the unit circle $e^{j\\omega}$.',
    q_zh: '$x[n] = 2^n u[n]$ 的 DTFT 存在。',
    ans: 'F',
    rationale: '$|2^n|$ grows exponentially as $n \\to \\infty$, so $\\sum_{n=0}^{\\infty} 2^n e^{-j\\omega n}$ diverges everywhere.',
    rationale_zh: '往右爆炸發散的序列沒有 DTFT（只能用 $z$ 變換且 $|z|>2$）。'
  },
  {
    id: 127, source: 'gauntlet', chapter: 'Ch.7', topic: 'DT Inverse Systems',
    q: 'If $y[n] - 0.5y[n-1] = x[n]$, the inverse system is $y_{\\text{inv}}[n] = x_{\\text{inv}}[n] - 0.5 x_{\\text{inv}}[n-1]$ (an FIR filter).',
    q_zh: '若系統為 $y[n] - 0.5y[n-1] = x[n]$，則其逆系統是一個兩項 FIR 濾波器。',
    ans: 'T',
    rationale: '$H(e^{j\\omega}) = \\frac{1}{1 - 0.5e^{-j\\omega}} \\implies H_{\\text{inv}}(e^{j\\omega}) = 1 - 0.5e^{-j\\omega}$, which is a 2-tap FIR filter.',
    rationale_zh: '一階 IIR 的倒數剛好把分母翻到分子，變成只有兩項的 FIR 濾波器！'
  },
  {
    id: 128, source: 'gauntlet', chapter: 'Ch.7', topic: 'DTFT Symmetry',
    q: 'If $x[n]$ is real-valued, then $|X(e^{j\\omega})|$ is an even function of $\\omega$.',
    q_zh: '若離散信號 $x[n]$ 為實數，則其振幅譜 $|X(e^{j\\omega})|$ 是關於 $\\omega$ 的偶函數。',
    ans: 'T',
    rationale: 'Real $x[n] \\implies X(e^{-j\\omega}) = X^*(e^{j\\omega}) \\implies |X(e^{-j\\omega})| = |X(e^{j\\omega})|$.',
    rationale_zh: '實數序列一樣滿足共軛對稱，所以振幅左右對稱（偶函數）。'
  },
  {
    id: 129, source: 'gauntlet', chapter: 'Ch.8', topic: 'Nyquist Rate',
    q: 'If $x_1(t)$ has Nyquist rate $100\\,\\text{Hz}$ and $x_2(t)$ has Nyquist rate $150\\,\\text{Hz}$, then $x_1(t) + x_2(t)$ has Nyquist rate $250\\,\\text{Hz}$.',
    q_zh: '若 $x_1(t)$ 的奈奎斯特率為 $100\\,\\text{Hz}$，$x_2(t)$ 為 $150\\,\\text{Hz}$，則 $x_1(t)+x_2(t)$ 的奈奎斯特率為 $250\\,\\text{Hz}$。',
    ans: 'F',
    rationale: 'Bandwidth of a SUM is $\\max(f_{M1}, f_{M2}) = 75\\,\\text{Hz}$, so Nyquist rate is $\\max(100, 150) = 150\\,\\text{Hz}$ (you add bandwidths only for PRODUCTS $x_1(t)x_2(t)$!).',
    rationale_zh: '相加取「最大值」（$150\\,\\text{Hz}$）；只有「相乘」才會讓兩個頻寬相加！'
  },
  {
    id: 130, source: 'gauntlet', chapter: 'Ch.8', topic: 'Product Bandwidth',
    q: 'If $x_1(t)$ is band-limited to $100\\,\\text{Hz}$ and $x_2(t)$ is band-limited to $150\\,\\text{Hz}$, then $x_1(t)x_2(t)$ is band-limited to $250\\,\\text{Hz}$ (Nyquist rate $500\\,\\text{Hz}$).',
    q_zh: '若 $x_1(t)$ 頻寬為 $100\\,\\text{Hz}$、$x_2(t)$ 頻寬為 $150\\,\\text{Hz}$，則乘積 $x_1(t)x_2(t)$ 的頻寬為 $250\\,\\text{Hz}$。',
    ans: 'T',
    rationale: 'Time-domain multiplication corresponds to frequency-domain convolution, whose support endpoints add: $100 + 150 = 250\\,\\text{Hz}$.',
    rationale_zh: '時域相乘等於頻域卷積，頻寬會相加變成 $100+150=250\\,\\text{Hz}$（奈奎斯特率 $500\\,\\text{Hz}$）。'
  },
  {
    id: 131, source: 'gauntlet', chapter: 'Ch.8', topic: 'DT Compression',
    q: 'A DT signal band-limited to $\\omega_M = \\frac{2\\pi}{5}$ can be compressed by downsampling by $N_D = 3$ without aliasing.',
    q_zh: '最高頻率為 $\\omega_M = \\frac{2\\pi}{5}$ 的離散信號，可以直接降採樣 $N_D = 3$ 倍而不發生混疊。',
    ans: 'F',
    rationale: '$N_D \\omega_M = 3 \\cdot \\frac{2\\pi}{5} = \\frac{6\\pi}{5} > \\pi$, causing aliasing. (You must first upsample by $N_U = 2$, then downsample by $N_D = 5$ to achieve $2/5$ rate without aliasing!)',
    rationale_zh: '乘上 $3$ 倍變成 $6\\pi/5 > \\pi$，超出邊界會混疊！（要先升採樣 $2$ 倍再降採樣 $5$ 倍才行。）'
  },
  {
    id: 132, source: 'gauntlet', chapter: 'Ch.8', topic: 'Sampling',
    q: 'If a real signal $x(t)$ is band-limited to $10\\,\\text{kHz}$ and sampled at $f_s = 15\\,\\text{kHz}$, an ideal LPF with cutoff $7.5\\,\\text{kHz}$ can still recover $x(t)$ perfectly.',
    q_zh: '若實數信號頻寬為 $10\\,\\text{kHz}$，以 $f_s = 15\\,\\text{kHz}$ 採樣後，仍可用截止頻率 $7.5\\,\\text{kHz}$ 的理想低通濾波器完美還原。',
    ans: 'F',
    rationale: 'Since $f_s = 15 < 2(10) = 20\\,\\text{kHz}$, frequencies in $[5, 10]\\,\\text{kHz}$ alias into $[5, 7.5]\\,\\text{kHz}$ and cannot be separated by an LPF.',
    rationale_zh: '已經欠採樣了（$15 < 20$），鄰近複製品已經撞進 $[5, 7.5]\\,\\text{kHz}$ 區域不可逆地毀損了，事後濾波也救不回來。'
  },
  {
    id: 133, source: 'gauntlet', chapter: 'Ch.9', topic: 'FDM',
    q: 'Using DSB-AM, at most $5$ real signals each band-limited to $2\\,\\text{kHz}$ can fit simultaneously in a $20\\,\\text{kHz}$ channel without overlap.',
    q_zh: '使用雙邊帶調幅（DSB-AM），一個 $20\\,\\text{kHz}$ 寬的通道最多能同時塞入 $5$ 路頻寬各為 $2\\,\\text{kHz}$ 的實數信號而不重疊。',
    ans: 'T',
    rationale: 'Each DSB-AM channel requires $2 B = 4\\,\\text{kHz}$, so $20 / 4 = 5$ channels fit cleanly.',
    rationale_zh: '每路 DSB 需要雙倍基頻寬度 $2 \\times 2 = 4\\,\\text{kHz}$，總寬度 $20\\,\\text{kHz}$ 剛好可放 $5$ 路。'
  },
  {
    id: 134, source: 'gauntlet', chapter: 'Ch.9', topic: 'SSB vs DSB',
    q: 'Using SSB-AM, up to $10$ real signals each band-limited to $2\\,\\text{kHz}$ can fit simultaneously in a $20\\,\\text{kHz}$ channel.',
    q_zh: '改用單邊帶（SSB-AM）後，同一條 $20\\,\\text{kHz}$ 通道最多可容納 $10$ 路頻寬各為 $2\\,\\text{kHz}$ 的實數信號。',
    ans: 'T',
    rationale: 'Each SSB channel occupies only $B = 2\\,\\text{kHz}$, doubling capacity to $20 / 2 = 10$ channels.',
    rationale_zh: 'SSB 每路只佔 $2\\,\\text{kHz}$，容量直接翻倍成 $10$ 路。'
  },
  {
    id: 135, source: 'gauntlet', chapter: 'Ch.9', topic: 'Modulation Index',
    q: 'In asynchronous AM $y(t) = [A + x(t)]\\cos(\\omega_c t)$, increasing $A$ increases the power efficiency $\\eta$ of the transmitted signal.',
    q_zh: '在非同步調幅 $y(t) = [A + x(t)]\\cos(\\omega_c t)$ 中，把直流載波 $A$ 調大可以提高傳輸功率效率 $\\eta$。',
    ans: 'F',
    rationale: 'Increasing $A$ puts MORE wasted power into the carrier impulses at $\\pm\\omega_c$, DECREASING sideband efficiency $\\eta = \\frac{P_x}{A^2 + P_x}$.',
    rationale_zh: '載波 $A$ 不帶任何資訊！$A$ 越大，發射機浪費在純載波上的電力越多，有效邊帶功率佔比（效率）反而越低。'
  },
  {
    id: 136, source: 'gauntlet', chapter: 'Ch.10', topic: 'Laplace ROC',
    q: 'The Laplace ROC of a causal signal can be a vertical strip $-2 < \\operatorname{Re}(s) < 1$.',
    q_zh: '一個因果信號的拉普拉斯變換 ROC 可以是一個垂直條帶 $-2 < \\operatorname{Re}(s) < 1$。',
    ans: 'F',
    rationale: 'A causal (right-sided) signal ALWAYS has a right half-plane ROC $\\operatorname{Re}(s) > \\sigma_{\\max}$ (extending to $+\\infty$), never bounded on the right.',
    rationale_zh: '因果信號只有右半邊（$t\\ge 0$），只要 $\\sigma$ 夠大就能壓住，因此它的 ROC 永遠是「往右無限延伸」的右半平面。'
  },
  {
    id: 137, source: 'gauntlet', chapter: 'Ch.10', topic: 'Laplace Pole-Zero',
    q: 'If $X(s)$ has poles at $s = -1, -1 \\pm j2$, and $+3$, how many distinct ROCs can correspond to $X(s)$? Statement: "There are $4$ possible ROCs."',
    q_zh: '若 $X(s)$ 的極點位於 $s = -1, -1\\pm j2, +3$，則 $X(s)$ 共有 $4$ 種可能的收斂域。',
    ans: 'F',
    rationale: 'The distinct real parts of the poles are $-1$ (three poles share $\\operatorname{Re}(s)=-1$) and $+3$. Two distinct vertical lines divide the $s$-plane into $3$ regions: $\\operatorname{Re}(s)<-1$, $-1<\\operatorname{Re}(s)<3$, and $\\operatorname{Re}(s)>3$.',
    rationale_zh: '看極點的「實部」有幾個不同的值！$-1$ 和 $-1\\pm j2$ 實部都是 $-1$，加上 $+3$ 只有 $2$ 條垂直線，把平面切出 $3$ 個區域，不是 $4$ 個！'
  },
  {
    id: 138, source: 'gauntlet', chapter: 'Ch.10', topic: 'Laplace Left-Sided',
    q: 'The inverse Laplace transform of $\\frac{1}{s + 4}$ with $\\ROC: \\operatorname{Re}(s) < -4$ is $e^{-4t}u(-t)$.',
    q_zh: '$\\frac{1}{s+4}$ 搭配收斂域 $\\operatorname{Re}(s) < -4$ 的反拉普拉斯變換為 $e^{-4t}u(-t)$。',
    ans: 'F',
    rationale: 'Missing the minus sign! Left-sided pair is $-e^{-at}u(-t) \\leftrightarrow \\frac{1}{s+a}$ ($\\operatorname{Re}(s)<-a$), so it equals $-e^{-4t}u(-t)$.',
    rationale_zh: '左側反變換前面「一定要加負號」：$-e^{-4t}u(-t)$！'
  },
  {
    id: 139, source: 'gauntlet', chapter: 'Ch.10', topic: 'Laplace Cascade',
    q: 'When two LTI systems $H_1(s)$ and $H_2(s)$ are cascaded, $\\ROC(H_1 H_2)$ is always equal to $\\ROC(H_1) \\cap \\ROC(H_2)$.',
    q_zh: '兩個 LTI 系統 $H_1(s)$ 與 $H_2(s)$ 串聯時，總系統的 ROC 永遠剛好等於 $\\ROC(H_1) \\cap \\ROC(H_2)$。',
    ans: 'F',
    rationale: 'It contains $\\ROC(H_1) \\cap \\ROC(H_2)$, and can be STRICTLY LARGER if a pole-zero cancellation occurs between $H_1(s)$ and $H_2(s)$.',
    rationale_zh: '如果有極零點剛好對消，總 ROC 可能會「比交集更大」（正確寫法是 $\\supseteq$，不是 $=$）。'
  },
  {
    id: 140, source: 'gauntlet', chapter: 'Ch.11', topic: 'z-Transform ROC',
    q: 'If $X(z)$ has poles at $z = 0.5$ and $z = -0.5$, there are $3$ possible ROCs.',
    q_zh: '若 $X(z)$ 的極點在 $z = 0.5$ 與 $z = -0.5$，則共有 $3$ 種可能的 ROC。',
    ans: 'F',
    rationale: '$z$-plane ROC boundaries are circles $|z| = r$. Both $0.5$ and $-0.5$ lie on the SAME circle $|z| = 0.5$, leaving only $2$ regions: $|z| < 0.5$ and $|z| > 0.5$.',
    rationale_zh: '$z$ 平面的收斂域邊界是「同心圓」不是垂直線！$0.5$ 與 $-0.5$ 到原點距離都是 $0.5$（同一顆圓），只能切出「圓內 $|z|<0.5$」與「圓外 $|z|>0.5$」共 $2$ 個區域！'
  },
  {
    id: 141, source: 'gauntlet', chapter: 'Ch.11', topic: 'z-Transform Causality',
    q: 'A causal DT LTI system with $H(z) = \\frac{z}{z - 0.5}$ has $\\ROC: |z| > 0.5$ and is BIBO stable.',
    q_zh: '因果離散系統 $H(z) = \\frac{z}{z - 0.5}$ 的 ROC 為 $|z| > 0.5$ 且 BIBO 穩定。',
    ans: 'T',
    rationale: 'Right-sided ($h[n] = (0.5)^n u[n]$) has $\\ROC: |z| > 0.5$, which contains the unit circle $|z|=1$.',
    rationale_zh: '極點半徑 $0.5 < 1$，圓外區域 $|z|>0.5$ 包含單位圓 $|z|=1$，既因果又穩定。'
  },
  {
    id: 142, source: 'gauntlet', chapter: 'Ch.11', topic: 'z-Transform Left-Sided',
    q: 'The $z$-transform of $x[n] = -3^n u[-n - 1]$ is $\\frac{1}{1 - 3z^{-1}}$ with $\\ROC: |z| < 3$.',
    q_zh: '$x[n] = -3^n u[-n-1]$ 的 $z$ 變換為 $\\frac{1}{1-3z^{-1}}$，ROC 為 $|z| < 3$。',
    ans: 'T',
    rationale: 'Direct Formula Sheet left-sided $z$-transform pair: $-a^n u[-n-1] \\leftrightarrow \\frac{1}{1-az^{-1}}$ for $|z|<|a|$.',
    rationale_zh: '完全符合公式表的左側 $z$ 變換標準轉換對。'
  },
  {
    id: 143, source: 'gauntlet', chapter: 'Ch.11', topic: 'Feedback Inverse',
    q: 'In a negative feedback loop with high forward gain $H(s) = K \\gg 1$ and feedback path $G(s)$, the closed-loop system approximates $1/G(s)$.',
    q_zh: '在負反饋迴路中，若前向增益 $H(s)=K \\gg 1$ 很大，則閉環轉移函數會趨近於反饋路徑的倒數 $1/G(s)$。',
    ans: 'T',
    rationale: '$Q(s) = \\frac{K}{1 + K G(s)} = \\frac{1}{1/K + G(s)} \\xrightarrow{K\\to\\infty} \\frac{1}{G(s)}$.',
    rationale_zh: '這正是用高增益放大器 + 負反饋構造逆系統（例如 Op-Amp 反相／同相電路）的核心原理！'
  },
  {
    id: 144, source: 'gauntlet', chapter: 'Ch.11', topic: 'Feedback Time Constant',
    q: 'Applying negative feedback $G(s) = K > 0$ to $H(s) = \\frac{Ga}{s+a}$ makes the closed-loop step response rise slower (larger time constant $\\tau$).',
    q_zh: '對一階系統 $H(s)=\\frac{Ga}{s+a}$ 加上負反饋 $G(s)=K>0$ 會讓階躍響應上升變慢（時間常數 $\\tau$ 變大）。',
    ans: 'F',
    rationale: 'The closed-loop pole moves left to $-a(1+GK)$, so $\\tau_{\\text{new}} = \\frac{1}{a(1+GK)} < \\frac{1}{a}$ shrinks — making the response FASTER!',
    rationale_zh: '負反饋把極點往左推得更遠，時間常數 $\\tau$ 縮小，系統反應變得「更快」而不是更慢。'
  },
  {
    id: 145, source: 'gauntlet', chapter: 'Ch.11', topic: 'Epidemic Stability',
    q: 'In the DT model $y[n] = x[n] + R(1-k)y[n-1]$ with $R = 1.2$, vaccinating $k = 0.1$ ($10\\%$) per day is sufficient to stabilize the system.',
    q_zh: '在模型 $y[n]=x[n]+R(1-k)y[n-1]$（$R=1.2$）中，每天疫苗覆蓋率 $k=0.1$（$10\\%$）就足以讓系統穩定。',
    ans: 'F',
    rationale: 'Pole is at $z = R(1-k) = 1.2(0.9) = 1.08 > 1$ (outside the unit circle!). Stability requires $k > 1 - 1/1.2 = 16.67\\%$.',
    rationale_zh: '極點位於 $z = 1.2 \\times 0.9 = 1.08 > 1$，還在單位圓外面，必須超過 $16.67\\%$ 才穩得住！'
  },
  {
    id: 146, source: 'gauntlet', chapter: 'Ch.5', topic: 'CTFT of Step',
    q: 'The CTFT of $u(t)$ is $\\frac{1}{j\\omega}$.',
    q_zh: '單位階躍函數 $u(t)$ 的連續傅立葉變換就是 $\\frac{1}{j\\omega}$。',
    ans: 'F',
    rationale: 'Missing the DC impulse $+ \\pi\\delta(\\omega)$! Since $u(t)$ has average value $1/2$, its CTFT is $\\frac{1}{j\\omega} + \\pi\\delta(\\omega)$.',
    rationale_zh: '大陷阱！$u(t)$ 有一半時間是 $1$（平均直流值 $1/2$），所以頻譜在 $\\omega=0$ 必有 $\\pi\\delta(\\omega)$ 項！'
  },
  {
    id: 147, source: 'gauntlet', chapter: 'Ch.6', topic: 'RLC Circuit',
    q: 'In a series RLC circuit with capacitor voltage output ($LC y\'\' + RC y\' + y = x$), increasing resistance $R$ increases the damping ratio $\\zeta$.',
    q_zh: '在串聯 RLC 電路中，把電阻 $R$ 調大將會增加系統的阻尼比 $\\zeta$。',
    ans: 'T',
    rationale: '$\\zeta = \\frac{R}{2}\\sqrt{\\frac{C}{L}}$ is directly proportional to $R$ (more resistance dissipates more energy, damping oscillations).',
    rationale_zh: '電阻代表能量消耗（摩擦力），$R$ 越大阻力越大、阻尼比 $\\zeta = \\frac{R}{2}\\sqrt{C/L}$ 越大。'
  },
  {
    id: 148, source: 'gauntlet', chapter: 'Ch.8', topic: 'C/D Conversion',
    q: 'If a CT signal $x(t)$ is sampled at $f_s = 10\\,\\text{kHz}$, the CT frequency $f = 5\\,\\text{kHz}$ maps to the DT frequency $\\Omega = \\pi$.',
    q_zh: '若以 $f_s = 10\\,\\text{kHz}$ 採樣，連續頻率 $f = 5\\,\\text{kHz}$ 會對應到離散頻率 $\\Omega = \\pi$。',
    ans: 'T',
    rationale: '$\\Omega = \\omega T = 2\\pi f / f_s = 2\\pi(5000)/10000 = \\pi$.',
    rationale_zh: '半採樣率 $f_s/2$ 永遠剛好對應到離散最高頻率 $\\Omega = \\pi$！'
  },
  {
    id: 149, source: 'gauntlet', chapter: 'Ch.10', topic: 'Laplace Initial/Final',
    q: 'If a causal LTI system has $H(s) = \\frac{s + 2}{(s+1)(s+3)}$, its step response approaches $2/3$ as $t \\to \\infty$.',
    q_zh: '若因果系統 $H(s) = \\frac{s+2}{(s+1)(s+3)}$，其單位階躍響應在 $t \\to \\infty$ 時趨近於 $2/3$。',
    ans: 'T',
    rationale: 'All poles are in the LHP (stable), so steady-state step response equals DC gain $H(0) = \\frac{2}{1 \\cdot 3} = \\frac{2}{3}$.',
    rationale_zh: '系統穩定，輸入常數 $1$（$u(t)$）的穩態輸出就是系統在 $\\omega=0$（$s=0$）的直流增益 $H(0)=2/3$！'
  },
  {
    id: 150, source: 'gauntlet', chapter: 'Ch.11', topic: 'Feedback Poles',
    q: 'Negative feedback always makes a stable plant more stable without any risk of instability.',
    q_zh: '負反饋永遠只會讓系統更穩定，絕對不可能把穩定的系統搞成不穩定。',
    ans: 'F',
    rationale: 'For 3rd-order or higher plants (or high loop gain with phase lag), excessive negative feedback gain $K$ can push closed-loop poles into the RHP!',
    rationale_zh: '高階系統（或有時間延遲時），負反饋增益 $K$ 調太大反而會讓相位落後超過 $180^\\circ$ 變成正反饋而震盪發散！'
  },
  // ==================== Q151 - Q200 ====================
  {
    id: 151, source: 'gauntlet', chapter: 'Ch.1', topic: 'Insufficient Info (?)',
    q: 'A system maps $x_1(t) = \\cos(t)$ to $y_1(t) = 2\\cos(t)$. Therefore, the system is linear.',
    q_zh: '某系統把輸入 $\\cos(t)$ 變成 $2\\cos(t)$，因此該系統必定是線性系統。',
    ans: '?',
    rationale: 'Insufficient information! Knowing the response to ONE input $\\cos(t)$ cannot verify superposition for all $a x_1(t) + b x_2(t)$ (e.g., $y(t) = 2x(t)$ is linear, while $y(t) = 2x(t) + x^2(t) - \\cos^2(t)$ is nonlinear!).',
    rationale_zh: '只給一組輸入輸出的測試結果無法證明線性！你不知道它對別的輸入或疊加會不會出現非線性項。'
  },
  {
    id: 152, source: 'gauntlet', chapter: 'Ch.1', topic: 'Insufficient Info (?)',
    q: 'An LTI system produces $y(t) = 0$ when $x(t) = \\cos(10t)$. Therefore, its frequency response satisfies $H(j10) = 0$.',
    q_zh: '已知某「LTI 系統」輸入 $\\cos(10t)$ 時輸出恆為 $0$，因此其頻率響應在 $\\omega=10$ 處必為 $H(j10) = 0$。',
    ans: 'T',
    rationale: 'Because the system is LTI and real-valued? Wait: for $x(t) = \\frac{1}{2}e^{j10t} + \\frac{1}{2}e^{-j10t}$, $y(t) = \\frac{1}{2}H(j10)e^{j10t} + \\frac{1}{2}H(-j10)e^{-j10t} \\equiv 0$ implies $H(j10) = 0$ AND $H(-j10) = 0$ by linear independence of $e^{\\pm j10t}$!',
    rationale_zh: '因為題目已經明確告訴你系統是「LTI」，$e^{j10t}$ 與 $e^{-j10t}$ 線性獨立，輸出恆為零必強制 $H(j10)=0$ 與 $H(-j10)=0$！'
  },
  {
    id: 153, source: 'gauntlet', chapter: 'Ch.2', topic: 'Insufficient Info (?)',
    q: 'An LTI system has $h(t) = 0$ for all $t < 0$. Therefore, it is BIBO stable.',
    q_zh: '已知一個 LTI 系統的脈衝響應在 $t<0$ 時恆為 $0$，因此它一定是 BIBO 穩定的。',
    ans: '?',
    rationale: 'Insufficient information! $h(t) = 0$ for $t < 0$ only guarantees CAUSALITY, not stability (e.g., $h(t) = e^{-t}u(t)$ is stable, whereas $h(t) = e^t u(t)$ is unstable).',
    rationale_zh: '$t<0$ 為零只能確定「因果性」，$t \\ge 0$ 的尾巴會不會發散完全不知道，所以無法判斷是否穩定（?）。'
  },
  {
    id: 154, source: 'gauntlet', chapter: 'Ch.3', topic: 'CTFS',
    q: 'If $x(t)$ is periodic with period $T = 4$ and $c_k = 0$ for all $k \\ne 0$, then $x(t)$ must be a constant signal.',
    q_zh: '若週期為 $4$ 的信號 $x(t)$ 所有非零次諧波係數 $c_k = 0$（$k\\ne 0$），則 $x(t)$ 必為常數信號（幾乎處處相等）。',
    ans: 'T',
    rationale: 'From the synthesis equation $x(t) = \\sum_{k=-\\infty}^{\\infty} c_k e^{jk\\omega_0 t} = c_0$, only the DC term survives.',
    rationale_zh: '只剩下 $k=0$ 的直流項 $c_0$，所有交流振盪成分全為零，自然是一個常數。'
  },
  {
    id: 155, source: 'gauntlet', chapter: 'Ch.3', topic: 'CTFS',
    q: 'If $x(t)$ is a periodic signal with period $T$, then $y(t) = x(2t)$ has period $2T$.',
    q_zh: '若 $x(t)$ 週期為 $T$，則 $y(t) = x(2t)$ 的週期為 $2T$。',
    ans: 'F',
    rationale: 'Compressing time by $2$ HALVES the period: $y(t + T/2) = x(2t + T) = x(2t) = y(t)$, so the period is $T/2$.',
    rationale_zh: '播放速度變快 $2$ 倍，週期會「減半」變成 $T/2$，不是 $2T$！'
  },
  {
    id: 156, source: 'gauntlet', chapter: 'Ch.4', topic: 'DTFS',
    q: 'If $x[n]$ is a DT periodic signal with period $N = 8$, then $y[n] = x[2n]$ has fundamental period $N_y = 4$.',
    q_zh: '若 $x[n]$ 的基波週期為 $N=8$，則 $y[n] = x[2n]$ 的基波週期必為 $4$。',
    ans: '?',
    rationale: 'Insufficient information! $y[n+4] = x[2n+8] = x[2n] = y[n]$ proves $4$ is a period, but the FUNDAMENTAL period could be smaller ($1$ or $2$) if $x[n]$ only had energy at even/odd harmonics (e.g., $x[n] = \\cos(\\frac{\\pi}{4}n) + \\cos(\\pi n)$? Wait: $x[n] = (-1)^n + \\cos(\\frac{\\pi}{4}n)$? No, if $x[n] = \\cos(\\pi n) + \\cos(\\pi n/4)$ has $N=8$, $y[n] = 1 + \\cos(\\pi n/2)$ has $N_y=4$; if $x[n] = \\delta_{\\text{odd}}[n]$ with period 8, $y[n]=0$ has $N_y=1$!).',
    rationale_zh: '$4$ 確實是一個週期，但不一定是「最小正週期（基波週期）」！如果原本 $x[n]$ 在奇數點有特徵而被 $x[2n]$ 丟掉了，週期可能縮成 $2$ 或 $1$。'
  },
  {
    id: 157, source: 'gauntlet', chapter: 'Ch.5', topic: 'CTFT',
    q: 'If $x(t) \\leftrightarrow X(j\\omega)$, then $x(-t) \\leftrightarrow X(-j\\omega)$.',
    q_zh: '若 $x(t) \\leftrightarrow X(j\\omega)$，則時間反轉 $x(-t)$ 的 CTFT 為 $X(-j\\omega)$。',
    ans: 'T',
    rationale: 'Substituting $u = -t$ in $\\int_{-\\infty}^{\\infty} x(-t)e^{-j\\omega t}dt$ gives $\\int_{-\\infty}^{\\infty} x(u)e^{j\\omega u}du = X(-j\\omega)$.',
    rationale_zh: '時域反轉對應頻域反轉，把 $\\omega$ 換成 $-\\omega$ 即可。'
  },
  {
    id: 158, source: 'gauntlet', chapter: 'Ch.5', topic: 'CTFT',
    q: 'The CTFT of $\\cos(\\omega_0 t)$ is $\\pi\\delta(\\omega - \\omega_0) - \\pi\\delta(\\omega + \\omega_0)$.',
    q_zh: '$\\cos(\\omega_0 t)$ 的 CTFT 是 $\\pi\\delta(\\omega - \\omega_0) - \\pi\\delta(\\omega + \\omega_0)$。',
    ans: 'F',
    rationale: 'Cosine is EVEN, so both impulses have a PLUS sign: $\\pi[\\delta(\\omega - \\omega_0) + \\delta(\\omega + \\omega_0)]$. (Minus sign is for $\\sin$ with $\\pi/j$.)',
    rationale_zh: '$\\cos$ 是偶函數，兩個脈衝前面都是「加號」！（減號是 $\\sin$ 才有的。）'
  },
  {
    id: 159, source: 'gauntlet', chapter: 'Ch.5', topic: 'CTFT Convolution',
    q: 'Convolving two rectangular pulses of width $2$ in time yields a triangular pulse of width $4$, whose CTFT is proportional to $\\operatorname{sinc}^2$.',
    q_zh: '兩個寬度為 $2$ 的矩形脈衝在時域卷積，會得到寬度為 $4$ 的三角形脈衝，其頻譜正比於 $\\operatorname{sinc}^2$。',
    ans: 'T',
    rationale: '$\\operatorname{rect} * \\operatorname{rect} = \\Lambda$ (triangle of double width), and in frequency $(\\operatorname{sinc})(\\operatorname{sinc}) = \\operatorname{sinc}^2$.',
    rationale_zh: '兩個一樣寬的方波卷積會變寬兩倍的三角波，對應頻域就是兩個 $\\text{sinc}$ 相乘變成 $\\text{sinc}^2$。'
  },
  {
    id: 160, source: 'gauntlet', chapter: 'Ch.6', topic: 'Bode Plots',
    q: 'If a Bode magnitude plot has slope $-20\\,\\text{dB/decade}$ everywhere from $\\omega = 0.01$ to $\\omega = 1000$, the system likely has a pole at the origin ($s = 0$).',
    q_zh: '若波德圖在 $\\omega = 0.01$ 到 $1000$ 整段區間斜率皆為 $-20\\,\\text{dB/decade}$，系統很可能有一個位於原點 $s=0$ 的極點（積分器）。',
    ans: 'T',
    rationale: 'An integrator $K/(j\\omega)$ has constant slope $-20\\,\\text{dB/dec}$ for all $\\omega > 0$.',
    rationale_zh: '一般極點在轉折頻率前是平的（$0\\,\\text{dB/dec}$），只有原點極點 $1/(j\\omega)$ 會從頭到尾斜率都是 $-20\\,\\text{dB/dec}$。'
  },
  {
    id: 161, source: 'gauntlet', chapter: 'Ch.6', topic: '2nd-Order Systems',
    q: 'For $H(s) = \\frac{25}{s^2 + 6s + 25}$, the undamped natural frequency is $\\omega_n = 25\\,\\text{rad/s}$.',
    q_zh: '系統 $H(s) = \\frac{25}{s^2 + 6s + 25}$ 的無阻尼自然頻率為 $\\omega_n = 25\\,\\text{rad/s}$。',
    ans: 'F',
    rationale: 'The constant term is $\\omega_n^2 = 25$, so $\\omega_n = \\sqrt{25} = 5\\,\\text{rad/s}$ (and $\\zeta = 6/(2\\cdot 5) = 0.6$).',
    rationale_zh: '常數項是 $\\omega_n^2 = 25$，所以要開根號得到 $\\omega_n = 5\\,\\text{rad/s}$！'
  },
  {
    id: 162, source: 'gauntlet', chapter: 'Ch.6', topic: 'Phase Distortion',
    q: 'A causal LTI system with $H(s) = \\frac{s - 2}{s + 2}$ is an all-pass filter with zero phase shift.',
    q_zh: '系統 $H(s) = \\frac{s-2}{s+2}$ 是零相位的全通濾波器。',
    ans: 'F',
    rationale: '$|H(j\\omega)| = \\frac{|j\\omega - 2|}{|j\\omega + 2|} = 1$ (all-pass), but its phase is $\\pi - 2\\arctan(\\omega/2) \\ne 0$ (nonlinear phase!).',
    rationale_zh: '它確實是全通（$|H|=1$），但相位不是 $0$（也不是線性相位）。'
  },
  {
    id: 163, source: 'gauntlet', chapter: 'Ch.7', topic: 'DTFT',
    q: 'If $X(e^{j\\omega}) = 1$ for $|\\omega| \\le \\pi/2$ and $0$ for $\\pi/2 < |\\omega| \\le \\pi$, then $x[0] = 1/2$.',
    q_zh: '若某離散信號的 DTFT 在 $[-\\pi/2, \\pi/2]$ 為 $1$、其餘為 $0$，則時域原點值 $x[0] = 1/2$。',
    ans: 'T',
    rationale: '$x[0] = \\frac{1}{2\\pi}\\int_{-\\pi}^{\\pi} X(e^{j\\omega})d\\omega = \\frac{\\pi}{2\\pi} = \\frac{1}{2}$.',
    rationale_zh: 'DTFT 在 $[-\\pi, \\pi]$ 的面積除以 $2\\pi$ 就是 $x[0]$：面積 $\\pi$ 除以 $2\\pi$ 等於 $1/2$！'
  },
  {
    id: 164, source: 'gauntlet', chapter: 'Ch.7', topic: 'DTFT Modulation',
    q: 'Multiplying a DT impulse response $h[n]$ by $(-1)^n$ turns an ideal DT low-pass filter into an ideal DT high-pass filter.',
    q_zh: '把離散理想低通濾波器的脈衝響應 $h[n]$ 乘上 $(-1)^n$，會將它變成一個理想高通濾波器。',
    ans: 'T',
    rationale: '$(-1)^n = e^{j\\pi n}$ shifts $H(e^{j\\omega})$ by $\\pi$, moving the passband from $0$ to $\\pm\\pi$ (high-pass!).',
    rationale_zh: '乘上 $e^{j\\pi n}$ 等於把頻譜平移 $\\pi$，原本在 $0$ 附近的低通通帶直接搬到 $\\pm\\pi$ 附近的高頻區！'
  },
  {
    id: 165, source: 'gauntlet', chapter: 'Ch.7', topic: 'DTFT Difference Eq',
    q: 'For $y[n] - \\frac{1}{2}y[n-1] = x[n] + x[n-1]$, the system\'s zero-frequency (DC) gain is $H(e^{j0}) = 4$.',
    q_zh: '系統 $y[n] - \\frac{1}{2}y[n-1] = x[n] + x[n-1]$ 的直流增益 $H(e^{j0}) = 4$。',
    ans: 'T',
    rationale: '$H(e^{j\\omega}) = \\frac{1 + e^{-j\\omega}}{1 - 0.5e^{-j\\omega}}$. At $\\omega = 0$, $e^{j0} = 1 \\implies H(e^{j0}) = \\frac{1+1}{1-0.5} = 4$.',
    rationale_zh: '令 $e^{-j\\omega}=1$ 代入：$(1+1)/(1-0.5) = 2/0.5 = 4$。'
  },
  {
    id: 166, source: 'gauntlet', chapter: 'Ch.8', topic: 'Sampling',
    q: 'The Nyquist rate of $x(t) = \\frac{\\sin(100\\pi t)}{\\pi t}$ is $100\\,\\text{Hz}$.',
    q_zh: '信號 $x(t) = \\frac{\\sin(100\\pi t)}{\\pi t}$ 的奈奎斯特採樣率（Nyquist Rate）為 $100\\,\\text{Hz}$。',
    ans: 'T',
    rationale: '$X(j\\omega)$ is nonzero for $|\\omega| \\le 100\\pi$, so $f_M = 50\\,\\text{Hz}$ and Nyquist rate is $2 f_M = 100\\,\\text{Hz}$.',
    rationale_zh: '頻帶邊界在 $\\omega_M = 100\\pi \\iff f_M = 50\\,\\text{Hz}$，故奈奎斯特率 $2 f_M = 100\\,\\text{Hz}$。'
  },
  {
    id: 167, source: 'gauntlet', chapter: 'Ch.8', topic: 'Sampling',
    q: 'A signal $x(t) = \\cos(200\\pi t) + \\sin(300\\pi t)$ is sampled at $f_s = 250\\,\\text{Hz}$. The reconstructed signal after an ideal LPF ($f_c = 125\\,\\text{Hz}$) will contain a $100\\,\\text{Hz}$ component and a $150\\,\\text{Hz}$ component.',
    q_zh: '將 $x(t) = \\cos(200\\pi t) + \\sin(300\\pi t)$ 以 $f_s = 250\\,\\text{Hz}$ 採樣並通過 $125\\,\\text{Hz}$ 低通濾波器後，輸出仍包含 $100\\,\\text{Hz}$ 與 $150\\,\\text{Hz}$ 成分。',
    ans: 'F',
    rationale: 'The LPF cutoff is $125\\,\\text{Hz}$, so $150\\,\\text{Hz}$ cannot appear! Instead, $150\\,\\text{Hz}$ aliases to $|150 - 250| = 100\\,\\text{Hz}$, colliding with the existing $100\\,\\text{Hz}$ tone!',
    rationale_zh: '$150\\,\\text{Hz}$ 超過了 $f_s/2 = 125\\,\\text{Hz}$，會混疊摺疊成 $|150 - 250| = 100\\,\\text{Hz}$，濾波器後不可能出現 $150\\,\\text{Hz}$。'
  },
  {
    id: 168, source: 'gauntlet', chapter: 'Ch.8', topic: 'DT Rate Change',
    q: 'To achieve a $3/4$ compression ratio (keep $3$ out of every $4$ samples) on a DT signal without aliasing, the signal must be band-limited to $|\\omega| \\le \\frac{3\\pi}{4}$.',
    q_zh: '若要在不混疊的前提下將離散信號壓縮為原本的 $3/4$（先升採樣 $3$ 倍再降採樣 $4$ 倍），原信號必須頻帶受限於 $|\\omega| \\le \\frac{3\\pi}{4}$。',
    ans: 'T',
    rationale: 'Upsampling by $3$ compresses $\\omega_M$ to $\\omega_M/3$ (with LPF removing images), and downsampling by $4$ stretches it to $\\frac{4}{3}\\omega_M \\le \\pi \\iff \\omega_M \\le \\frac{3\\pi}{4}$.',
    rationale_zh: '先壓縮 $3$ 倍再拉寬 $4$ 倍，總伸縮倍率為 $4/3$，只要 $\\frac{4}{3}\\omega_M \\le \\pi$ 就不會混疊！'
  },
  {
    id: 169, source: 'gauntlet', chapter: 'Ch.9', topic: 'AM',
    q: 'If $x(t)$ is a baseband signal with $X(j0) = 5$, then $y(t) = x(t)\\cos(100t)$ has $Y(j0) = 0$.',
    q_zh: '若基頻信號 $x(t)$ 滿足 $X(j0) = 5$（且頻寬 $< 100$），則調變信號 $y(t) = x(t)\\cos(100t)$ 滿足 $Y(j0) = 0$。',
    ans: 'T',
    rationale: 'AM shifts $X(j\\omega)$ to $\\pm 100$, leaving zero energy at DC ($\omega=0$) whenever $\\omega_M < 100$.',
    rationale_zh: '調變把原本在 $0$ 附近的頻譜整個搬到 $\\pm 100$ 去了，只要原本沒超過 $100$，直流點 $\\omega=0$ 處就變成 $0$！'
  },
  {
    id: 170, source: 'gauntlet', chapter: 'Ch.9', topic: 'TDM vs FDM',
    q: 'In Pulse-Amplitude Modulation (PAM) with rectangular pulses of nonzero width $\\Delta$, the pulse train is strictly band-limited.',
    q_zh: '在脈衝振幅調變（PAM）中，只要使用寬度 $\\Delta > 0$ 的矩形脈衝，該信號就是嚴格頻帶受限的。',
    ans: 'F',
    rationale: 'A rectangular pulse has a $\\operatorname{sinc}$ spectrum extending to $\\pm\\infty$, which is NOT band-limited (causing ISI when passed through a band-limited channel — A5.1!).',
    rationale_zh: '矩形方波的頻譜是無限延伸的 $\\text{sinc}$ 函數，永遠不是頻帶受限的（這正是 A5.1 產生碼間干擾 ISI 的原因）。'
  },
  {
    id: 171, source: 'gauntlet', chapter: 'Ch.9', topic: 'Intersymbol Interference',
    q: 'Using band-limited sinc pulses $\\frac{\\sin(\\pi t / T)}{\\pi t}$ for PAM eliminates intersymbol interference (ISI) at the sampling instants $t = nT$.',
    q_zh: '改用頻帶受限的 sinc 脈衝 $\\frac{\\sin(\\pi t / T)}{\\pi t}$ 進行 PAM 傳輸，可以消除在採樣時刻 $t = nT$ 處的碼間干擾（ISI）。',
    ans: 'T',
    rationale: 'At $t = nT$ ($n \\ne 0$), $\\sin(\\pi n) = 0$, so every neighboring pulse crosses zero precisely at the other symbols\' sampling instants! (A5.1)',
    rationale_zh: '因為 $\\operatorname{sinc}$ 在其他整數倍時刻 $t=nT$ ($n\\ne 0$) 剛好全部通過零點，彼此互不干擾！'
  },
  {
    id: 172, source: 'gauntlet', chapter: 'Ch.10', topic: 'Laplace ROC',
    q: 'If $X(s)$ has a pole at $s = 0$ (e.g., $X(s) = \\frac{1}{s(s+2)}$), can $x(t)$ have a CTFT $X(j\\omega)$ that converges in the ordinary (non-impulse) sense? Statement: "The ROC of $X(s)$ contains $s = 0$."',
    q_zh: '若 $X(s) = \\frac{1}{s(s+2)}$，則存在某種 ROC 使得 $X(s)$ 的收斂域包含原點 $s = 0$。',
    ans: 'F',
    rationale: 'An ROC can NEVER contain any pole! Since $s = 0$ is a pole, $s = 0$ is excluded from every possible ROC of $X(s)$.',
    rationale_zh: 'ROC 永遠不能包含任何極點！既然 $s=0$ 本身就是極點，任何收斂域都不可能踩到 $s=0$。'
  },
  {
    id: 173, source: 'gauntlet', chapter: 'Ch.10', topic: 'Laplace Properties',
    q: 'If $x(t) \\leftrightarrow X(s)$ with ROC $R$, then $e^{-3t}x(t) \\leftrightarrow X(s + 3)$ with ROC shifted left by $3$.',
    q_zh: '若 $x(t) \\leftrightarrow X(s)$ 的 ROC 為 $R$，則 $e^{-3t}x(t)$ 的拉普拉斯變換為 $X(s+3)$，且 ROC 整體向左平移 $3$。',
    ans: 'T',
    rationale: '$s$-shift property: $e^{s_0 t}x(t) \\leftrightarrow X(s - s_0)$ with ROC $R + \\operatorname{Re}(s_0)$. Here $s_0 = -3$.',
    rationale_zh: '乘上 $e^{-3t}$ 等於幫信號多加了 $3$ 的衰減力道，所以原本的 $\\sigma$ 邊界可以整體往左退 $3$ 格（$s \\to s+3$）。'
  },
  {
    id: 174, source: 'gauntlet', chapter: 'Ch.10', topic: 'Laplace Convolution',
    q: 'If a causal LTI system $H(s) = \\frac{1}{s+2}$ receives input $x(t) = e^{t}u(t)$, the output $y(t)$ is bounded as $t \\to \\infty$.',
    q_zh: '因果穩定系統 $H(s) = \\frac{1}{s+2}$ 若輸入一個發散信號 $x(t) = e^t u(t)$，其輸出 $y(t)$ 在 $t\\to\\infty$ 時仍是有界的。',
    ans: 'F',
    rationale: '$Y(s) = \\frac{1}{(s+2)(s-1)}$ has a causal pole at $s = +1$, producing $\\frac{1}{3}e^t u(t)$ which grows unbounded! (BIBO stability only promises bounded output for BOUNDED inputs.)',
    rationale_zh: 'BIBO 穩定只保證「有界輸入 $\\to$ 有界輸出」；如果你餵給它一個爆炸的輸入 $e^t u(t)$，輸出照樣跟著爆炸！'
  },
  {
    id: 175, source: 'gauntlet', chapter: 'Ch.11', topic: 'z-Transform',
    q: 'A causal DT LTI system $H(z) = \\frac{1 - 2z^{-1}}{1 - 0.5z^{-1}}$ is BIBO stable, and its causal inverse $H_{\\text{inv}}(z)$ is also BIBO stable.',
    q_zh: '因果系統 $H(z) = \\frac{1 - 2z^{-1}}{1 - 0.5z^{-1}}$ 本身 BIBO 穩定，且其因果逆系統也 BIBO 穩定。',
    ans: 'F',
    rationale: '$H(z)$ is stable (pole at $z=0.5$ inside $|z|=1$), but $H_{\\text{inv}}(z) = \\frac{1 - 0.5z^{-1}}{1 - 2z^{-1}}$ has a pole at $z = 2$ OUTSIDE the unit circle, so the causal inverse is unstable!',
    rationale_zh: '原系統零點在 $z=2$（單位圓外），反過來變成逆系統的極點在 $z=2$，所以因果逆系統會發散不穩定！'
  },
  {
    id: 176, source: 'gauntlet', chapter: 'Ch.11', topic: 'z-Transform',
    q: 'If $x[n]$ is a finite-length sequence nonzero only on $0 \\le n \\le 10$, then its $z$-transform ROC includes the unit circle $|z| = 1$.',
    q_zh: '若 $x[n]$ 只在有限區間 $0 \\le n \\le 10$ 非零，則其 $z$ 變換的 ROC 必定包含單位圓 $|z| = 1$。',
    ans: 'T',
    rationale: 'A causal finite-length sequence $X(z) = \\sum_{n=0}^{10} x[n]z^{-n}$ converges for all $z \\ne 0$, which includes $|z| = 1$.',
    rationale_zh: '有限項多項式只可能在 $z=0$（或 $z=\\infty$）發散，單位圓 $|z|=1$ 永遠安全落在收斂域內。'
  },
  {
    id: 177, source: 'gauntlet', chapter: 'Ch.11', topic: 'z-Transform Delay',
    q: 'The $z$-transform of $x[n - 2]$ is $z^{-2}X(z)$.',
    q_zh: '延遲兩拍的離散信號 $x[n-2]$ 之 $z$ 變換為 $z^{-2}X(z)$。',
    ans: 'T',
    rationale: 'Direct Formula Sheet $z$-transform time-shift property: $x[n - n_0] \\leftrightarrow z^{-n_0}X(z)$.',
    rationale_zh: '離散時移 $n_0$ 格在 $z$ 域就是乘上 $z^{-n_0}$（所以 $z^{-1}$ 常被稱為單位延遲器）。'
  },
  {
    id: 178, source: 'gauntlet', chapter: 'Ch.11', topic: 'Feedback',
    q: 'In an amplifier $H(s) = \\frac{100}{s + 10}$ with negative feedback $G(s) = K$, setting $K = 0.9$ increases the bandwidth from $10\\,\\text{rad/s}$ to $100\\,\\text{rad/s}$.',
    q_zh: '放大器 $H(s) = \\frac{100}{s + 10}$ 加上負反饋 $G(s) = 0.9$ 後，頻寬會從 $10\\,\\text{rad/s}$ 提升到 $100\\,\\text{rad/s}$。',
    ans: 'T',
    rationale: '$Q(s) = \\frac{100}{s + 10 + 100(0.9)} = \\frac{100}{s + 100}$, shifting the pole (and $-3\\,\\text{dB}$ bandwidth) from $10$ to $100\\,\\text{rad/s}$!',
    rationale_zh: '閉環分母變成 $s + 10 + 100(0.9) = s + 100$，極點與頻寬直接放大 $10$ 倍變成 $100\\,\\text{rad/s}$！'
  },
  {
    id: 179, source: 'gauntlet', chapter: 'Ch.11', topic: 'Feedback DC Gain',
    q: 'For the same feedback loop $H(s) = \\frac{100}{s + 10}$ and $G(s) = 0.9$, the closed-loop DC gain is $10$.',
    q_zh: '承上題，在 $H(s) = \\frac{100}{s + 10}$ 與負反饋 $G(s) = 0.9$ 下，閉環直流增益為 $10$。',
    ans: 'F',
    rationale: 'Open-loop DC gain was $H(0) = 10$. Closed-loop DC gain is $Q(0) = \\frac{100}{100} = 1$ (decreased by factor $10$, matching the $10\\times$ bandwidth increase!).',
    rationale_zh: '開環直流增益才是 $10$；加上負反饋頻寬變 $10$ 倍後，閉環直流增益等比例縮小 $10$ 倍變成 $Q(0)=1$！'
  },
  {
    id: 180, source: 'gauntlet', chapter: 'Ch.1', topic: 'Erratum Check',
    q: 'The channel $y(t) = 0.8\\,x(2t)$ ("$80\\%$ as loud, twice as fast") can be completely characterized by a frequency response $H(j\\omega)$.',
    q_zh: '「音量變成 $80\\%$、語速變成 $2$ 倍快」的系統 $y(t) = 0.8\\,x(2t)$ 可以用頻率響應 $H(j\\omega)$ 來完整描述。',
    ans: 'F',
    rationale: 'Time scaling $x(2t)$ violates time-invariance, so the system is NOT LTI and has NO $H(j\\omega)$! (Official 2024 Midterm 1 Q2.1 erratum lesson.)',
    rationale_zh: '這就是 2024 期中一 Q2.1 官方勘誤的核心觀念：語速變兩倍（$x(2t)$）破壞時不變性，根本不是 LTI 系統，不能用 $H(j\\omega)$！'
  },
  {
    id: 181, source: 'gauntlet', chapter: 'Ch.2', topic: 'Impulse Area',
    q: 'The signal $x(t) = 5\\delta(t - 1)$ has value $5$ at $t = 1$ and area $1$.',
    q_zh: '信號 $x(t) = 5\\delta(t-1)$ 在 $t=1$ 處的高度為 $5$，積分面積為 $1$。',
    ans: 'F',
    rationale: 'In CT, $5\\delta(t-1)$ has infinite height at $t=1$ and AREA (weight) equal to $5$!',
    rationale_zh: '連續時間的 $\\delta(t)$ 高度是無窮大，前面的係數 $5$ 代表的是「積分面積（權重）為 $5$」！'
  },
  {
    id: 182, source: 'gauntlet', chapter: 'Ch.3', topic: 'CTFS',
    q: 'If a periodic signal $x(t)$ has period $T$, its average power $P_T$ equals $\\sum_{k=-\\infty}^{\\infty} |c_k|^2$.',
    q_zh: '週期信號 $x(t)$ 的平均功率 $P_T$ 等於所有 CTFS 係數平方和 $\\sum_{k=-\\infty}^{\\infty} |c_k|^2$。',
    ans: 'T',
    rationale: 'Direct statement of Parseval\'s identity for CTFS on Page 1 of the official Formula Sheet.',
    rationale_zh: '這正是公式表第一頁的帕塞瓦爾恆等式（Parseval\'s Identity）。'
  },
  {
    id: 183, source: 'gauntlet', chapter: 'Ch.4', topic: 'DTFS',
    q: 'A DT complex exponential $e^{j(\\omega_0 + 2\\pi)n}$ is identical to $e^{j\\omega_0 n}$ for all integers $n$.',
    q_zh: '對所有整數 $n$ 而言，離散複指數 $e^{j(\\omega_0 + 2\\pi)n}$ 與 $e^{j\\omega_0 n}$ 完全相同。',
    ans: 'T',
    rationale: '$e^{j(\\omega_0 + 2\\pi)n} = e^{j\\omega_0 n} e^{j2\\pi n} = e^{j\\omega_0 n} \\cdot 1 = e^{j\\omega_0 n}$ since $n \\in \\mathbb{Z}$.',
    rationale_zh: '因為 $n$ 是整數，$e^{j2\\pi n} = 1$ 永遠成立，這就是 DT 頻率 $2\\pi$ 週期性的根源。'
  },
  {
    id: 184, source: 'gauntlet', chapter: 'Ch.5', topic: 'CTFT',
    q: 'If $x(t)$ is real and even, then $\\angle X(j\\omega)$ can only take values $0$ or $\\pm\\pi$ (where $X(j\\omega) \\ne 0$).',
    q_zh: '若 $x(t)$ 是實偶信號，則在 $X(j\\omega) \\ne 0$ 處，其相角 $\\angle X(j\\omega)$ 只能是 $0$ 或 $\\pm\\pi$。',
    ans: 'T',
    rationale: '$X(j\\omega)$ is purely real and even: positive real numbers have phase $0$, and negative real numbers have phase $\\pm\\pi$.',
    rationale_zh: '因為 $X(j\\omega)$ 是純實數：正實數相角為 $0$，負實數相角為 $\\pm\\pi$（例如 $\\text{sinc}$ 變負時相位跳 $\\pi$）。'
  },
  {
    id: 185, source: 'gauntlet', chapter: 'Ch.6', topic: 'Differential Equations',
    q: 'An LTI system described by $\\frac{dy(t)}{dt} + 5y(t) = x(t)$ has frequency response $H(j\\omega) = \\frac{1}{5 + j\\omega}$.',
    q_zh: '由微分方程 $\\frac{dy(t)}{dt} + 5y(t) = x(t)$ 描述的 LTI 系統，其頻率響應為 $H(j\\omega) = \\frac{1}{5 + j\\omega}$。',
    ans: 'T',
    rationale: 'Applying $\\frac{d}{dt} \\leftrightarrow j\\omega$ gives $(j\\omega + 5)Y(j\\omega) = X(j\\omega) \\implies H(j\\omega) = \\frac{1}{5+j\\omega}$.',
    rationale_zh: '微分變乘以 $j\\omega$，直接移項得 $H(j\\omega) = 1/(5+j\\omega)$。'
  },
  {
    id: 186, source: 'gauntlet', chapter: 'Ch.7', topic: 'DTFT',
    q: 'For an LTI system $y[n] = x[n] - x[n-1]$, the frequency response is $H(e^{j\\omega}) = 1 - e^{-j\\omega}$, which is a high-pass filter.',
    q_zh: '一階差分系統 $y[n]=x[n]-x[n-1]$ 的頻率響應為 $1-e^{-j\\omega}$，屬於高通濾波器。',
    ans: 'T',
    rationale: '$|H(e^{j0})| = 0$ (blocks DC) and $|H(e^{j\\pi})| = |1 - (-1)| = 2$ (maximizes $\\omega = \\pi$).',
    rationale_zh: '在 $\\omega=0$ 增益為 $0$，在 $\\omega=\\pi$ 增益為 $2$，標準的兩點高通濾波器。'
  },
  {
    id: 187, source: 'gauntlet', chapter: 'Ch.8', topic: 'Sampling',
    q: 'If $x(t)$ is sampled with period $T = 0.01\\,\\text{s}$, the sampling frequency in rad/s is $\\omega_s = 200\\pi\\,\\text{rad/s}$.',
    q_zh: '若採樣週期為 $T = 0.01\\,\\text{s}$，則採樣角頻率為 $\\omega_s = 200\\pi\\,\\text{rad/s}$。',
    ans: 'T',
    rationale: '$\\omega_s = \\frac{2\\pi}{T} = \\frac{2\\pi}{0.01} = 200\\pi\\,\\text{rad/s}$ ($f_s = 100\\,\\text{Hz}$).',
    rationale_zh: '$f_s = 1/0.01 = 100\\,\\text{Hz}$，乘上 $2\\pi$ 就是 $\\omega_s = 200\\pi\\,\\text{rad/s}$。'
  },
  {
    id: 188, source: 'gauntlet', chapter: 'Ch.8', topic: 'First-Order Hold',
    q: 'First-order hold (linear interpolation) has a triangular impulse response of width $2T$ and a $\\operatorname{sinc}^2$ frequency response.',
    q_zh: '一階保持（線性內插）的脈衝響應是寬度為 $2T$ 的三角形，其頻率響應為 $\\operatorname{sinc}^2$ 形式。',
    ans: 'T',
    rationale: 'Triangle $h_1(t) = (1 - |t|/T)$ on $[-T, T]$ has CTFT $T\\,\\operatorname{sinc}^2(\\omega T/(2\\pi))$, decaying faster than ZOH\'s $\\operatorname{sinc}$. (A4.1)',
    rationale_zh: '線性內插相當於把兩個方波再卷積一次變成三角波，頻域因此變成 $\\text{sinc}^2$，衰減更快、誤差更小！'
  },
  {
    id: 189, source: 'gauntlet', chapter: 'Ch.9', topic: 'Squaring Modulator',
    q: 'Passing $x(t) + \\cos(\\omega_c t)$ through a squarer $(\\cdot)^2$ produces the desired AM term $2x(t)\\cos(\\omega_c t)$ along with baseband distortion $x^2(t) + \\frac{1}{2}$ and a $2\\omega_c$ harmonic.',
    q_zh: '將 $x(t)+\\cos(\\omega_c t)$ 輸入平方器 $(\\cdot)^2$，輸出會同時包含想要的調幅項 $2x(t)\\cos(\\omega_c t)$、基頻失真項與 $2\\omega_c$ 諧波。',
    ans: 'T',
    rationale: '$(x(t) + \\cos(\\omega_c t))^2 = x^2(t) + \\frac{1}{2} + 2x(t)\\cos(\\omega_c t) + \\frac{1}{2}\\cos(2\\omega_c t)$. A BPF around $\\omega_c$ isolates $x(t)\\cos(\\omega_c t)$. (2024 Final Q1.3)',
    rationale_zh: '完全正確！這就是 2024 期末考 Q1.3 用非線性平方器實現調幅的原理，再用帶通濾波器把中間那一項抓出來即可。'
  },
  {
    id: 190, source: 'gauntlet', chapter: 'Ch.9', topic: 'PSK vs PAM',
    q: 'In binary phase-shift keying (PSK), data bits are encoded into the phase of the carrier rather than its amplitude.',
    q_zh: '在二進位相移鍵控（BPSK）中，數位資料是編碼在載波的「相位」上而非振幅上。',
    ans: 'T',
    rationale: '$z(t) = \\sum_n p(t - nT)\\cos(\\omega_c t + a[n])$ encodes information in the phase $a[n]$ (e.g., $0$ vs $\\pi/2$ or $\\pi$). (A5.2)',
    rationale_zh: '振幅鍵控（ASK/PAM）調振幅、頻移鍵控（FSK）調頻率、相移鍵控（PSK）調相位。'
  },
  {
    id: 191, source: 'gauntlet', chapter: 'Ch.10', topic: 'Laplace',
    q: 'If $X(s)$ has a pole at $s = -3$ and zero at $s = -3$? Wait: if $x(t) = e^{-2t}u(t) + e^{-5t}u(t)$, then its Laplace ROC is $\\operatorname{Re}(s) > -5$.',
    q_zh: '信號 $x(t) = e^{-2t}u(t) + e^{-5t}u(t)$ 的拉普拉斯變換 ROC 為 $\\operatorname{Re}(s) > -5$。',
    ans: 'F',
    rationale: 'The combined ROC is the INTERSECTION: $(\\operatorname{Re}(s)>-2) \\cap (\\operatorname{Re}(s)>-5) = \\operatorname{Re}(s) > -2$ (right of the RIGHTMOST pole!).',
    rationale_zh: '兩個訊號相加，ROC 要取「交集」！必須同時滿足 $\\operatorname{Re}(s)>-2$ 和 $>-5$，交集是更嚴格的 $\\operatorname{Re}(s) > -2$！'
  },
  {
    id: 192, source: 'gauntlet', chapter: 'Ch.10', topic: 'Laplace',
    q: 'If $X(s)$ has ROC $\\operatorname{Re}(s) > 2$, then $x(t)$ cannot be a left-sided signal.',
    q_zh: '若 $X(s)$ 的 ROC 為 $\\operatorname{Re}(s) > 2$，則 $x(t)$ 不可能是左側信號。',
    ans: 'T',
    rationale: 'A nonzero left-sided signal has ROC $\\operatorname{Re}(s) < \\sigma_{\\min}$ (extending to $-\\infty$), never a right half-plane $\\operatorname{Re}(s) > 2$.',
    rationale_zh: '非零左側信號的 ROC 一定是「往左無限延伸」的左半平面，不可能是往右延伸的 $\\operatorname{Re}(s)>2$。'
  },
  {
    id: 193, source: 'gauntlet', chapter: 'Ch.10', topic: 'Laplace',
    q: 'For a causal LTI system $H(s) = \\frac{s + 3}{(s+1)(s+2)}$, the system is BIBO stable.',
    q_zh: '因果系統 $H(s) = \\frac{s+3}{(s+1)(s+2)}$ 是 BIBO 穩定的。',
    ans: 'T',
    rationale: 'Both poles ($-1, -2$) lie in the LHP, so causal $\\ROC: \\operatorname{Re}(s) > -1$ contains the $j\\omega$-axis.',
    rationale_zh: '極點全在左半平面（$-1, -2$），因果系統的 ROC $\\operatorname{Re}(s)>-1$ 包含虛軸，故穩定。'
  },
  {
    id: 194, source: 'gauntlet', chapter: 'Ch.10', topic: 'Laplace',
    q: 'A non-causal LTI system can NEVER be BIBO stable.',
    q_zh: '非因果（Non-causal）的 LTI 系統絕對不可能是 BIBO 穩定的。',
    ans: 'F',
    rationale: 'Many non-causal systems are BIBO stable (e.g., $h(t) = e^{-|t|}$ or a 5-point symmetric moving average $y[n]=\\frac{1}{5}\\sum_{k=-2}^2 x[n-k]$).',
    rationale_zh: '大錯特錯！例如 $h(t) = e^{-|t|}$ 或對稱移動平均濾波器，雖然偷看了未來（非因果），但總面積有限，非常穩定！'
  },
  {
    id: 195, source: 'gauntlet', chapter: 'Ch.11', topic: 'z-Transform',
    q: 'The DT system $H(z) = \\frac{1}{1 - z^{-1}}$ (accumulator) is BIBO stable when causal.',
    q_zh: '離散累加器 $H(z) = \\frac{1}{1 - z^{-1}}$ 在因果條件下是 BIBO 穩定的。',
    ans: 'F',
    rationale: 'Its pole lies ON the unit circle at $z = 1$, so the causal ROC $|z| > 1$ does NOT contain $|z| = 1$ (output $y[n]=n+1$ grows unbounded for $x[n]=u[n]$).',
    rationale_zh: '極點剛好踩在單位圓 $|z|=1$ 上（$z=1$），收斂域 $|z|>1$ 不包含單位圓本身，輸入單位階躍會累加爆炸！'
  },
  {
    id: 196, source: 'gauntlet', chapter: 'Ch.11', topic: 'z-Transform',
    q: 'If $H(z)$ has a pole at $z = 0.5 e^{j\\pi/3}$ and is causal, it is BIBO stable.',
    q_zh: '若因果離散系統 $H(z)$ 的極點位於 $z = 0.5 e^{j\\pi/3}$，則此系統是 BIBO 穩定的。',
    ans: 'T',
    rationale: 'The pole radius is $|z| = 0.5 < 1$ (strictly inside the unit circle), so $|z| > 0.5$ includes $|z|=1$.',
    rationale_zh: '這個複數極點到原點的距離（半徑）是 $0.5 < 1$，穩穩落在單位圓裡面！'
  },
  {
    id: 197, source: 'gauntlet', chapter: 'Ch.11', topic: 'Feedback',
    q: 'If a plant $H(s) = \\frac{1}{s}$ (integrator) is placed in a unity negative feedback loop ($G(s) = 1$), the closed-loop system is causal and BIBO stable.',
    q_zh: '將一個積分器 $H(s) = \\frac{1}{s}$ 放進單位負反饋迴路（$G(s)=1$）後，閉環系統會變成因果且 BIBO 穩定的。',
    ans: 'T',
    rationale: '$Q(s) = \\frac{1/s}{1 + 1/s} = \\frac{1}{s + 1}$, moving the pole from $s = 0$ into the LHP at $s = -1$!',
    rationale_zh: '原本在原點不穩定的積分器，加上單位負反饋後變成一階低通 $1/(s+1)$，極點進到左半平面變穩定了！'
  },
  {
    id: 198, source: 'gauntlet', chapter: 'Ch.11', topic: 'Echo Cancellation',
    q: 'An echo channel $h(t) = \\delta(t) + 0.5\\delta(t - T)$ ($T > 0$) has a causal, BIBO-stable inverse system.',
    q_zh: '回音通道 $h(t) = \\delta(t) + 0.5\\delta(t-T)$（$T>0$）存在一個因果且 BIBO 穩定的逆系統（回音消除器）。',
    ans: 'T',
    rationale: '$H(s) = 1 + 0.5e^{-sT} \\implies H_{\\text{inv}}(s) = \\frac{1}{1 + 0.5e^{-sT}} = \\sum_{k=0}^{\\infty} (-0.5)^k e^{-ksT}$, so $h_{\\text{inv}}(t) = \\sum_{k=0}^{\\infty} (-0.5)^k \\delta(t - kT)$ is causal and $\\sum |{-0.5}|^k = 2 < \\infty$! (2022 Final Q2.3)',
    rationale_zh: '用無窮等比級數展開 $\\frac{1}{1+0.5e^{-sT}}$，因為衰減係數 $|{-0.5}|<1$，因果反饋消除器完全收斂穩定！'
  },
  {
    id: 199, source: 'gauntlet', chapter: 'Ch.10', topic: '2022 Scope',
    q: 'In <code>final-exam-2022.pdf</code>, Questions 1.2, 1.6, and 1.7 were confirmed by Prof. Di Matteo to be OUT of scope for 2026W1.',
    q_zh: '根據課程官方說明，2022 期末考卷的 Q1.2、Q1.6 與 Q1.7 在 2026W1 並未涵蓋（屬於超綱練習題）。',
    ans: 'T',
    rationale: 'Explicitly noted in PrairieLearn P4.1 / Learning-Outcomes.md: "We did not cover material required for 1.2, and 1.6, and 1.7 in the 2022 exam."',
    rationale_zh: '這是 PrairieLearn 官方頁面上明寫的考試範圍提示，複習 2022 考古題時不用浪費時間死磕這三題。'
  },
  {
    id: 200, source: 'gauntlet', chapter: 'Ch.11', topic: 'Master Unification',
    q: 'The CTFT is obtained by evaluating the bilateral Laplace transform on the imaginary axis $s = j\\omega$, while the DTFT is obtained by evaluating the $z$-transform on the unit circle $z = e^{j\\omega}$.',
    q_zh: '連續傅立葉變換（CTFT）等價於雙邊拉普拉斯變換在虛軸 $s=j\\omega$ 上的取值；離散傅立葉變換（DTFT）等價於 $z$ 變換在單位圓 $z=e^{j\\omega}$ 上的取值。',
    ans: 'T',
    rationale: 'Assuming the respective ROCs contain the $j\\omega$-axis ($\\operatorname{Re}(s)=0$) and the unit circle ($|z|=1$), $X(s)|_{s=j\\omega} = X(j\\omega)$ and $X(z)|_{z=e^{j\\omega}} = X(e^{j\\omega})$.',
    rationale_zh: '這就是貫穿整門 ELEC 221 課程的終極大一統：$s=j\\omega$ 虛軸 $\\leftrightarrow$ CTFT，$z=e^{j\\omega}$ 單位圓 $\\leftrightarrow$ DTFT！'
  }
];


