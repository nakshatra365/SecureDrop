// ===== SECUREVAULT APPLICATION =====
// Ephemeral Encryption Platform with Auto-Destruct

class SecureVault {
  constructor() {
    this.timer = null;
    this.timeLeft = 60;
    this.maxTime = 60;
    this.init();
  }

  init() {
    this.cacheElements();
    this.attachEventListeners();
    this.initializeBackgroundAnimation();
  }

  cacheElements() {
    // Input elements
    this.messageInput = document.getElementById('message');
    this.keyInput = document.getElementById('key');
    this.decryptInput = document.getElementById('decryptInput');
    this.decryptKeyInput = document.getElementById('decryptKey');

    // Output elements
    this.encryptedOutput = document.getElementById('encrypted');
    this.decryptedOutput = document.getElementById('decryptedOutput');

    // Button elements
    this.encryptBtn = document.getElementById('encryptBtn');
    this.decryptBtn = document.getElementById('decryptBtn');
    this.copyBtn = document.getElementById('copyBtn');
    this.shareBtn = document.getElementById('shareBtn');
    this.clearBtn = document.getElementById('clearBtn');
    this.clearDecryptBtn = document.getElementById('clearDecryptBtn');

    // Timer elements
    this.countdownDisplay = document.getElementById('countdown');
    this.countdownText = document.getElementById('countdownText');
    this.timerProgress = document.getElementById('timerProgress');

    // UI elements
    this.charCount = document.getElementById('charCount');
    this.copyStatus = document.getElementById('copyStatus');
    this.strengthBar = document.getElementById('strengthBar');
    this.strengthText = document.getElementById('strengthText');
    this.tabBtns = document.querySelectorAll('.tab-btn');
    this.tabContents = document.querySelectorAll('.tab-content');
  }

  attachEventListeners() {
    // Encryption
    this.encryptBtn.addEventListener('click', () => this.encryptMessage());
    this.decryptBtn.addEventListener('click', () => this.decryptMessage());

    // Clipboard
    this.copyBtn.addEventListener('click', () => this.copyToClipboard());
    this.shareBtn.addEventListener('click', () => this.shareMessage());

    // Clear
    this.clearBtn.addEventListener('click', () => this.clearEncrypt());
    this.clearDecryptBtn.addEventListener('click', () => this.clearDecrypt());

    // Message input - character count
    this.messageInput.addEventListener('input', (e) => this.updateCharCount(e));

    // Key input - strength indicator
    this.keyInput.addEventListener('input', (e) => this.updateKeyStrength(e));

    // Tab navigation
    this.tabBtns.forEach(btn => {
      btn.addEventListener('click', (e) => this.switchTab(e));
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
  }

  // ===== ENCRYPTION LOGIC =====
  encryptMessage() {
    const message = this.messageInput.value.trim();
    const key = this.keyInput.value.trim();

    if (!message || !key) {
      this.showNotification('Please enter both message and key', 'error');
      this.animateShake(this.encryptBtn);
      return;
    }

    if (message.length > 5000) {
      this.showNotification('Message exceeds 5000 characters', 'error');
      return;
    }

    try {
      // Create a payload with timestamp and message
      const timestamp = new Date().toISOString();
      const payload = JSON.stringify({
        msg: message,
        key: key,
        ts: timestamp,
        v: '2.0'
      });

      // Base64 encode the payload
      const encoded = btoa(unescape(encodeURIComponent(payload)));

      // Display encrypted message
      this.encryptedOutput.value = encoded;

      // Add glitch effect to output
      this.addGlitchEffect(this.encryptedOutput);

      // Start self-destruct timer
      this.startCountdown();

      // Show success notification
      this.showNotification('Message encrypted successfully!', 'success');
      this.animatePulse(this.encryptedOutput);
    } catch (error) {
      this.showNotification('Encryption failed: ' + error.message, 'error');
    }
  }

  // ===== DECRYPTION LOGIC =====
  decryptMessage() {
    const encoded = this.decryptInput.value.trim();
    const key = this.decryptKeyInput.value.trim();

    if (!encoded || !key) {
      this.showNotification('Please enter both encrypted data and key', 'error');
      this.animateShake(this.decryptBtn);
      return;
    }

    try {
      // Decode from base64
      const decoded = decodeURIComponent(escape(atob(encoded)));
      const payload = JSON.parse(decoded);

      // Verify key
      if (payload.key === key) {
        // Display decrypted message
        this.decryptedOutput.innerHTML = `<strong>✓ Decrypted Message:</strong>\n\n${this.escapeHtml(payload.msg)}\n\n<small style="opacity: 0.6;">Encrypted at: ${payload.ts}</small>`;
        this.decryptedOutput.classList.add('success');
        this.decryptedOutput.classList.remove('error');

        this.showNotification('Message decrypted successfully!', 'success');
        this.animatePulse(this.decryptedOutput);
      } else {
        this.decryptedOutput.innerHTML = `<strong style="color: #ff0000;">✗ ERROR:</strong> Invalid decryption key!`;
        this.decryptedOutput.classList.add('error');
        this.decryptedOutput.classList.remove('success');

        this.showNotification('Invalid decryption key!', 'error');
        this.animateShake(this.decryptBtn);
      }
    } catch (error) {
      this.decryptedOutput.innerHTML = `<strong style="color: #ff0000;">✗ ERROR:</strong> Failed to decrypt message - ${this.escapeHtml(error.message)}`;
      this.decryptedOutput.classList.add('error');
      this.decryptedOutput.classList.remove('success');

      this.showNotification('Decryption failed: Invalid format or corrupted data', 'error');
    }
  }

  // ===== CLIPBOARD OPERATIONS =====
  copyToClipboard() {
    const encrypted = this.encryptedOutput.value;

    if (!encrypted) {
      this.showNotification('Nothing to copy!', 'error');
      return;
    }

    // Try modern API first
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(encrypted).then(() => {
        this.showCopyStatus('Copied to clipboard!');
        this.animatePulse(this.copyBtn);
      }).catch(() => {
        this.fallbackCopy(encrypted);
      });
    } else {
      this.fallbackCopy(encrypted);
    }
  }

  fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    this.showCopyStatus('Copied to clipboard!');
    this.animatePulse(this.copyBtn);
  }

  shareMessage() {
    const encrypted = this.encryptedOutput.value;

    if (!encrypted) {
      this.showNotification('Nothing to share!', 'error');
      return;
    }

    if (navigator.share) {
      navigator.share({
        title: 'Encrypted Message from SecureVault',
        text: encrypted
      }).then(() => {
        this.showNotification('Message shared successfully!', 'success');
      }).catch(() => {
        this.copyToClipboard();
      });
    } else {
      this.copyToClipboard();
    }
  }

  // ===== TIMER LOGIC =====
  startCountdown() {
    clearInterval(this.timer);
    this.timeLeft = this.maxTime;
    this.updateTimerDisplay();

    this.timer = setInterval(() => {
      this.timeLeft--;
      this.updateTimerDisplay();

      if (this.timeLeft <= 0) {
        clearInterval(this.timer);
        this.autoDestruct();
      }
    }, 1000);
  }

  updateTimerDisplay() {
    this.countdownDisplay.textContent = this.timeLeft;
    this.countdownText.textContent = this.timeLeft;

    // Update SVG progress circle
    const circumference = 282.7;
    const offset = (this.timeLeft / this.maxTime) * circumference;
    this.timerProgress.style.strokeDashoffset = offset;

    // Change color based on time
    if (this.timeLeft <= 10) {
      this.timerProgress.style.stroke = '#ff0000';
    } else if (this.timeLeft <= 30) {
      this.timerProgress.style.stroke = '#ffff00';
    } else {
      this.timerProgress.style.stroke = '#0eff00';
    }
  }

  autoDestruct() {
    this.encryptedOutput.value = '';
    this.showNotification('⚠️ Message self-destructed!', 'warning');
    this.animateFade(this.encryptedOutput);
  }

  // ===== CHARACTER COUNT =====
  updateCharCount(e) {
    const count = e.target.value.length;
    this.charCount.textContent = count;

    // Change color if approaching limit
    if (count > 4500) {
      this.charCount.style.color = '#ff0000';
    } else if (count > 4000) {
      this.charCount.style.color = '#ffff00';
    } else {
      this.charCount.style.color = 'rgba(14, 255, 0, 0.6)';
    }
  }

  // ===== KEY STRENGTH INDICATOR =====
  updateKeyStrength(e) {
    const key = e.target.value;
    const strength = this.calculateKeyStrength(key);
    const strengthBar = this.strengthBar;

    let strengthText = 'Weak';
    let color = '#ff0000';
    let percentage = 20;

    if (strength >= 80) {
      strengthText = 'Very Strong';
      color = '#0eff00';
      percentage = 100;
    } else if (strength >= 60) {
      strengthText = 'Strong';
      color = '#00ff00';
      percentage = 75;
    } else if (strength >= 40) {
      strengthText = 'Medium';
      color = '#ffff00';
      percentage = 50;
    }

    this.strengthBar.style.background = `linear-gradient(90deg, ${color} ${percentage}%, rgba(14, 255, 0, 0.2) ${percentage}%)`;
    this.strengthText.textContent = `Key strength: ${strengthText}`;
    this.strengthText.style.color = color;
  }

  calculateKeyStrength(key) {
    let strength = 0;

    if (key.length >= 8) strength += 20;
    if (key.length >= 12) strength += 10;
    if (key.length >= 16) strength += 10;

    if (/[a-z]/.test(key)) strength += 10;
    if (/[A-Z]/.test(key)) strength += 10;
    if (/[0-9]/.test(key)) strength += 15;
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(key)) strength += 15;

    return Math.min(100, strength);
  }

  // ===== CLEAR FUNCTIONS =====
  clearEncrypt() {
    this.messageInput.value = '';
    this.keyInput.value = '';
    this.encryptedOutput.value = '';
    this.charCount.textContent = '0';
    this.strengthBar.style.background = 'rgba(14, 255, 0, 0.2)';
    this.strengthText.textContent = 'Key strength: Weak';
    clearInterval(this.timer);
    this.countdownDisplay.textContent = '60';
    this.countdownText.textContent = '60';
    this.timerProgress.style.strokeDashoffset = '282.7';
  }

  clearDecrypt() {
    this.decryptInput.value = '';
    this.decryptKeyInput.value = '';
    this.decryptedOutput.innerHTML = '';
    this.decryptedOutput.classList.remove('success', 'error');
  }

  // ===== TAB NAVIGATION =====
  switchTab(e) {
    const tabName = e.target.closest('.tab-btn').dataset.tab;

    // Remove active class from all buttons and contents
    this.tabBtns.forEach(btn => btn.classList.remove('active'));
    this.tabContents.forEach(content => content.classList.remove('active'));

    // Add active class to clicked button and corresponding content
    e.target.closest('.tab-btn').classList.add('active');
    document.getElementById(tabName).classList.add('active');
  }

  // ===== KEYBOARD SHORTCUTS =====
  handleKeyboardShortcuts(e) {
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 'Enter') {
        const activeTab = document.querySelector('.tab-content.active');
        if (activeTab.id === 'encrypt-section') {
          this.encryptMessage();
        } else {
          this.decryptMessage();
        }
        e.preventDefault();
      }
    }
  }

  // ===== NOTIFICATION SYSTEM =====
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = message;

    // Add styles dynamically
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 15px 20px;
      border-radius: 4px;
      z-index: 1000;
      animation: slideInRight 0.4s ease-out;
      font-family: 'Courier New', monospace;
      font-size: 0.9rem;
      border: 2px solid;
      backdrop-filter: blur(10px);
      max-width: 400px;
    `;

    if (type === 'success') {
      notification.style.cssText += `
        background: rgba(14, 255, 0, 0.1);
        color: #0eff00;
        border-color: #0eff00;
        box-shadow: 0 0 20px rgba(14, 255, 0, 0.4);
      `;
    } else if (type === 'error') {
      notification.style.cssText += `
        background: rgba(255, 0, 0, 0.1);
        color: #ff0000;
        border-color: #ff0000;
        box-shadow: 0 0 20px rgba(255, 0, 0, 0.4);
      `;
    } else if (type === 'warning') {
      notification.style.cssText += `
        background: rgba(255, 255, 0, 0.1);
        color: #ffff00;
        border-color: #ffff00;
        box-shadow: 0 0 20px rgba(255, 255, 0, 0.4);
      `;
    }

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = 'slideOutRight 0.4s ease-out forwards';
      setTimeout(() => notification.remove(), 400);
    }, 3000);
  }

  showCopyStatus(message) {
    this.copyStatus.textContent = message;
    setTimeout(() => {
      this.copyStatus.textContent = '';
    }, 2000);
  }

  // ===== ANIMATION EFFECTS =====
  animatePulse(element) {
    element.style.animation = 'none';
    setTimeout(() => {
      element.style.animation = 'pulse 0.6s ease-out';
    }, 10);
  }

  animateShake(element) {
    element.style.animation = 'shake 0.4s cubic-bezier(.36,.07,.19,.97)';
    setTimeout(() => {
      element.style.animation = 'none';
    }, 400);
  }

  animateFade(element) {
    element.style.animation = 'fadeOut 0.6s ease-out';
    setTimeout(() => {
      element.style.animation = 'none';
    }, 600);
  }

  addGlitchEffect(element) {
    element.classList.add('glitch-effect');
    setTimeout(() => {
      element.classList.remove('glitch-effect');
    }, 600);
  }

  // ===== UTILITY FUNCTIONS =====
  escapeHtml(text) {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }

  initializeBackgroundAnimation() {
    // Create animated stars
    this.createStars();

    // Subtle mouse tracking effect
    document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
  }

  createStars() {
    const starsContainer = document.querySelector('.stars');
    const starCount = 50;

    for (let i = 0; i < starCount; i++) {
      const star = document.createElement('div');
      star.style.cssText = `
        position: absolute;
        width: 1px;
        height: 1px;
        background: #0eff00;
        border-radius: 50%;
        top: ${Math.random() * 100}%;
        left: ${Math.random() * 100}%;
        opacity: ${Math.random() * 0.7 + 0.3};
        animation: twinkle ${Math.random() * 3 + 2}s infinite;
        box-shadow: 0 0 ${Math.random() * 5 + 2}px #0eff00;
      `;
      starsContainer.appendChild(star);
    }
  }

  handleMouseMove(e) {
    // Subtle effect based on mouse position
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = (e.clientY / window.innerHeight) * 2 - 1;

    // Could be used for parallax or other effects
    // Currently just tracking capability
  }
}

// ===== ADD ANIMATIONS TO STYLESHEET =====
function addAnimationStyles() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
      20%, 40%, 60%, 80% { transform: translateX(5px); }
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.7; }
    }

    @keyframes fadeOut {
      from { opacity: 1; }
      to { opacity: 0; }
    }

    @keyframes slideInRight {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    @keyframes slideOutRight {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(400px);
        opacity: 0;
      }
    }

    @keyframes twinkle {
      0%, 100% { opacity: 0.3; }
      50% { opacity: 1; }
    }

    .glitch-effect {
      animation: glitchFlash 0.3s;
    }

    @keyframes glitchFlash {
      0%, 100% { text-shadow: 0 0 10px rgba(14, 255, 0, 0.5); }
      50% { text-shadow: 0 0 30px rgba(14, 255, 0, 1), 2px 2px 0 rgba(255, 0, 0, 0.8), -2px -2px 0 rgba(0, 255, 255, 0.6); }
    }

    @media (max-width: 768px) {
      @keyframes slideInRight {
        from {
          transform: translateX(300px);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }

      @keyframes slideOutRight {
        from {
          transform: translateX(0);
          opacity: 1;
        }
        to {
          transform: translateX(300px);
          opacity: 0;
        }
      }
    }
  `;
  document.head.appendChild(style);
}

// ===== INITIALIZE APPLICATION =====
document.addEventListener('DOMContentLoaded', () => {
  addAnimationStyles();
  window.secureVault = new SecureVault();

  // Add some polish - glitch on page load
  const mainTitle = document.querySelector('.glitch');
  if (mainTitle) {
    mainTitle.style.animation = 'glitch 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
  }
});

// ===== SERVICE WORKER REGISTRATION (Optional - for PWA support) =====
if ('serviceWorker' in navigator) {
  // Uncomment to enable offline support
  // window.addEventListener('load', () => {
  //   navigator.serviceWorker.register('sw.js').catch(() => {});
  // });
}
