// Replace this with your actual API Gateway URL
const apiUrl = 'https://your-api-gateway-url.com/broadcast';

const sendButton = document.getElementById('send-button');
const messageInput = document.getElementById('message-input');
const messageTitleInput = document.getElementById('message-title');
const messageList = document.getElementById('message-list');

sendButton.addEventListener('click', async () => {
  const message = messageInput.value.trim();
  const title = messageTitleInput.value.trim();
  
  if (!message) {
    alert('Please enter a message!');
    return;
  }

  try {
    const requestBody = {
      message: message
    };
    
    // Add title to the request if provided
    if (title) {
      requestBody.title = title;
    }

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    if (response.ok) {
      alert('✅ Message broadcasted!');
      addMessageToList(message, title);
      messageInput.value = '';
      messageTitleInput.value = '';
    } else {
      const errText = await response.text();
      console.error('Error response:', errText);
      alert('Failed to send message.');
    }
  } catch (error) {
    console.error('Fetch error:', error);
    alert('An error occurred while sending the message.');
  }
});

function addMessageToList(message, title = '') {
  const li = document.createElement('li');
  const timestamp = new Date().toLocaleString();
  const displayTitle = title ? `<strong>${title}</strong><br>` : '';
  li.innerHTML = `
    <div class="activity-item">
      <div class="activity-icon success">✓</div>
      <div class="activity-content">
        <h4>${title || 'API Broadcast Message'}</h4>
        <p>${message}</p>
        <div class="activity-meta">
          <span class="time">${timestamp}</span>
          <span class="status success">Sent via API</span>
        </div>
      </div>
    </div>
  `;
  messageList.prepend(li);
}

// Character counting functionality
document.addEventListener('DOMContentLoaded', function() {
    // Title character counter
    const titleInput = document.getElementById('message-title');
    const titleCharCount = document.getElementById('title-char-count');
    
    if (titleInput && titleCharCount) {
        titleInput.addEventListener('input', function() {
            const count = this.value.length;
            titleCharCount.textContent = count;
            
            // Change color based on limit
            if (count > 80) {
                titleCharCount.style.color = '#ef4444';
            } else if (count > 60) {
                titleCharCount.style.color = '#f59e0b';
            } else {
                titleCharCount.style.color = '#94a3b8';
            }
        });
    }
    
    // Message character counter
    const messageInput = document.getElementById('message-input');
    const messageCharCount = document.getElementById('char-count');
    
    if (messageInput && messageCharCount) {
        messageInput.addEventListener('input', function() {
            const count = this.value.length;
            messageCharCount.textContent = count;
            
            // Change color based on limit
            if (count > 450) {
                messageCharCount.style.color = '#ef4444';
            } else if (count > 350) {
                messageCharCount.style.color = '#f59e0b';
            } else {
                messageCharCount.style.color = '#94a3b8';
            }
        });
    }
});

// ===== NEW NAVIGATION AND UI FUNCTIONALITY (ADDED WITHOUT CHANGING EXISTING CODE) =====

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', function() {
    // Navigation handling for the new sections
    const navLinks = document.querySelectorAll('.nav-link');
    const pageElements = document.querySelectorAll('.page-section');

    // Handle navigation click
    function handleNavigation(targetPage) {
        // Hide all page sections
        pageElements.forEach(page => {
            page.classList.remove('active');
        });

        // Remove active class from all nav links
        navLinks.forEach(link => {
            link.classList.remove('active');
        });

        // Show target page and set active nav (add '-section' to match HTML IDs)
        const targetElement = document.getElementById(targetPage + '-section');
        if (targetElement) {
            targetElement.classList.add('active');
        }

        // Find and activate corresponding nav link
        const activeNavLink = document.querySelector(`[data-page="${targetPage}"]`);
        if (activeNavLink) {
            activeNavLink.classList.add('active');
        }
    }

    // Add click event listeners to navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetPage = this.getAttribute('data-page');
            if (targetPage) {
                handleNavigation(targetPage);
            }
        });
    });

    // Initialize dashboard as default page
    handleNavigation('dashboard');

    // Quick compose button functionality (separate from main API functionality)
    const quickSendBtn = document.querySelector('.btn-primary');
    if (quickSendBtn && quickSendBtn.textContent.includes('Send Quick Message')) {
        quickSendBtn.addEventListener('click', function(e) {
            e.preventDefault();
            const title = document.querySelector('#quick-title');
            const message = document.querySelector('#quick-message');
            
            if (title && message && title.value && message.value) {
                showNotification('Quick message sent successfully!', 'success');
                // Clear form
                title.value = '';
                message.value = '';
            } else {
                showNotification('Please fill in all fields', 'error');
            }
        });
    }

    // Compose page functionality with live preview
    const messageContentInput = document.querySelector('#message-content');
    const messageTitleInput = document.querySelector('#message-title');
    const previewTitle = document.querySelector('.preview-notification strong');
    const previewMessage = document.querySelector('.preview-notification p');

    if (messageContentInput) {
        messageContentInput.addEventListener('input', function() {
            const title = messageTitleInput ? messageTitleInput.value || 'Your App' : 'Your App';
            const message = this.value || 'Your message will appear here...';
            
            if (previewTitle) previewTitle.textContent = title;
            if (previewMessage) previewMessage.textContent = message;
        });
    }

    if (messageTitleInput) {
        messageTitleInput.addEventListener('input', function() {
            const title = this.value || 'Your App';
            if (previewTitle) previewTitle.textContent = title;
        });
    }

    // Full compose send button (separate from main API send button)
    const sendFullMessageBtn = document.querySelector('.btn-primary.btn-full');
    if (sendFullMessageBtn) {
        sendFullMessageBtn.addEventListener('click', function(e) {
            e.preventDefault();
            const title = document.querySelector('#message-title');
            const content = document.querySelector('#message-content');
            
            if (title && content && title.value && content.value) {
                showNotification('Message sent successfully!', 'success');
                // Clear form
                title.value = '';
                content.value = '';
                // Reset preview
                if (previewTitle) previewTitle.textContent = 'Your App';
                if (previewMessage) previewMessage.textContent = 'Your message will appear here...';
            } else {
                showNotification('Please fill in all required fields', 'error');
            }
        });
    }

    // Filter functionality for messages
    const messageFilters = document.querySelectorAll('.btn-outline');
    messageFilters.forEach(filter => {
        filter.addEventListener('click', function() {
            // Remove active class from all filters
            messageFilters.forEach(f => f.classList.remove('active'));
            // Add active class to clicked filter
            this.classList.add('active');
            
            // Filter messages (placeholder functionality)
            const filterType = this.textContent.toLowerCase();
            console.log(`Filtering messages by: ${filterType}`);
        });
    });

    // Filter tags for subscribers
    const filterTags = document.querySelectorAll('.filter-tag');
    filterTags.forEach(tag => {
        tag.addEventListener('click', function() {
            this.classList.toggle('active');
            // Filter subscribers logic here
            const activeFilters = Array.from(document.querySelectorAll('.filter-tag.active'))
                .map(tag => tag.textContent);
            console.log('Active filters:', activeFilters);
        });
    });

    // Settings toggles
    const toggles = document.querySelectorAll('.toggle-label input[type="checkbox"]');
    toggles.forEach(toggle => {
        toggle.addEventListener('change', function() {
            const settingText = this.closest('.setting-toggle').querySelector('span');
            const setting = settingText ? settingText.textContent : 'Setting';
            console.log(`${setting}: ${this.checked ? 'enabled' : 'disabled'}`);
        });
    });

    // Settings save button
    const saveSettingsBtn = document.querySelector('.settings-actions .btn-primary');
    if (saveSettingsBtn) {
        saveSettingsBtn.addEventListener('click', function(e) {
            e.preventDefault();
            showNotification('Settings saved successfully!', 'success');
        });
    }

    // Add new subscriber button
    const addSubscriberBtn = document.querySelector('.subscribers-actions .btn-primary');
    if (addSubscriberBtn && addSubscriberBtn.textContent.includes('Add Subscriber')) {
        addSubscriberBtn.addEventListener('click', function(e) {
            e.preventDefault();
            showNotification('Add subscriber feature coming soon!', 'info');
        });
    }

    // Search functionality
    const searchInputs = document.querySelectorAll('input[type="search"]');
    searchInputs.forEach(input => {
        input.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            console.log(`Searching for: ${searchTerm}`);
            // Add search logic here
        });
    });

    // Message action buttons
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('btn-small')) {
            e.preventDefault();
            const action = e.target.textContent.trim();
            const messageCard = e.target.closest('.message-card');
            
            if (messageCard) {
                const messageTitle = messageCard.querySelector('h4');
                const titleText = messageTitle ? messageTitle.textContent : 'message';
                
                console.log(`${action} action on message: ${titleText}`);
                
                if (action === 'Delete') {
                    if (confirm(`Are you sure you want to delete "${titleText}"?`)) {
                        messageCard.remove();
                        showNotification('Message deleted successfully!', 'success');
                    }
                } else {
                    showNotification(`${action} feature coming soon!`, 'info');
                }
            }
        }
    });

    // Chart animations (simple simulation)
    setTimeout(animateCharts, 1000);

    // Notification system
    function showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${getNotificationColor(type)};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            z-index: 1000;
            font-weight: 500;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;
        notification.textContent = message;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    function getNotificationColor(type) {
        switch (type) {
            case 'success': return 'linear-gradient(135deg, #22c55e, #16a34a)';
            case 'error': return 'linear-gradient(135deg, #ef4444, #dc2626)';
            case 'warning': return 'linear-gradient(135deg, #f59e0b, #d97706)';
            default: return 'linear-gradient(135deg, #3b82f6, #2563eb)';
        }
    }

    // Animate charts
    function animateCharts() {
        // Animate bar chart
        const chartBars = document.querySelectorAll('.chart-bar');
        const heights = [60, 80, 45, 90, 70, 65, 85];
        
        chartBars.forEach((bar, index) => {
            if (heights[index]) {
                setTimeout(() => {
                    bar.style.height = heights[index] + '%';
                }, index * 200);
            }
        });

        // Animate progress bars
        const progressBars = document.querySelectorAll('.progress-fill');
        const widths = [85, 92, 78, 65];
        
        progressBars.forEach((bar, index) => {
            if (widths[index]) {
                setTimeout(() => {
                    bar.style.width = widths[index] + '%';
                }, index * 300 + 500);
            }
        });
    }

    // Responsive sidebar toggle for mobile
    function initMobileMenu() {
        const sidebar = document.querySelector('.sidebar');
        
        // Create mobile menu button
        const mobileMenuBtn = document.createElement('button');
        mobileMenuBtn.className = 'mobile-menu-btn';
        mobileMenuBtn.innerHTML = '☰';
        mobileMenuBtn.style.cssText = `
            display: none;
            position: fixed;
            top: 1rem;
            left: 1rem;
            z-index: 1001;
            background: rgba(26, 31, 46, 0.9);
            border: 1px solid rgba(255, 255, 255, 0.1);
            color: white;
            padding: 0.5rem;
            border-radius: 6px;
            cursor: pointer;
            font-size: 1.2rem;
        `;
        
        document.body.appendChild(mobileMenuBtn);
        
        // Toggle sidebar on mobile
        mobileMenuBtn.addEventListener('click', function() {
            if (sidebar) {
                sidebar.classList.toggle('mobile-open');
            }
        });
        
        // Close sidebar when clicking outside on mobile
        document.addEventListener('click', function(e) {
            if (window.innerWidth <= 768 && 
                sidebar &&
                !sidebar.contains(e.target) && 
                !mobileMenuBtn.contains(e.target)) {
                sidebar.classList.remove('mobile-open');
            }
        });
        
        // Show/hide mobile menu button based on screen size
        function checkScreenSize() {
            if (window.innerWidth <= 768) {
                mobileMenuBtn.style.display = 'block';
            } else {
                mobileMenuBtn.style.display = 'none';
                if (sidebar) {
                    sidebar.classList.remove('mobile-open');
                }
            }
        }
        
        window.addEventListener('resize', checkScreenSize);
        checkScreenSize();
    }
    
    initMobileMenu();
});
