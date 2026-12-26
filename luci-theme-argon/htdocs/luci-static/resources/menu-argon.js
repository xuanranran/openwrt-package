'use strict';
'require baseclass';
'require ui';

/**
 * Native JavaScript slide animation utilities
 * Replaces jQuery slideUp/slideDown functionality with better performance
 */
const SlideAnimations = {
	/**
	 * Animation durations in milliseconds
	 */
	durations: {
		fast: 200,
		normal: 400,
		slow: 600
	},

	getDuration: function(duration) {
		if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
			return 0;
		return typeof duration === 'string' ?
			(this.durations[duration] || this.durations.normal) :
			(duration == null ? this.durations.normal : duration);
	},

	/**
	 * Map to track running animations and their cleanup functions
	 */
	runningAnimations: new WeakMap(),

	/**
	 * Slide element down (show) with animation
	 * @param {Element} element - DOM element to animate
	 * @param {string|number} duration - Animation duration ('fast', 'normal', 'slow' or milliseconds)
	 * @param {function} callback - Optional callback function when animation completes
	 */
	slideDown: function(element, duration, callback) {
		if (!element) {
			console.warn('SlideAnimations.slideDown: No element provided');
			return;
		}
		
		// Stop any existing animation on this element
		this.stop(element);
		
		// Convert duration string to milliseconds
		const animDuration = this.getDuration(duration);
		
		// Store original styles
		const originalStyles = {
			display: element.style.display,
			overflow: element.style.overflow,
			height: element.style.height,
			transition: element.style.transition
		};
		
		// Set initial state for animation
		element.style.display = 'block';
		element.style.overflow = 'hidden';
		element.style.height = '0px';
		element.style.transition = `height ${animDuration}ms ease-out`;
		
		// Force reflow to ensure initial state is applied
		element.offsetHeight;
		
		// Get the target height
		const targetHeight = element.scrollHeight;
		
		// Animate to full height
		element.style.height = targetHeight + 'px';
		
		// Set up cleanup function
		const cleanup = () => {
			element.style.height = originalStyles.height || '';
			element.style.overflow = originalStyles.overflow || '';
			element.style.transition = originalStyles.transition || '';
			
			// Remove from running animations map
			this.runningAnimations.delete(element);
			
			if (callback && typeof callback === 'function') {
				try {
					callback.call(element);
				} catch (e) {
					console.error('SlideAnimations callback error:', e);
				}
			}
		};
		
		// Store cleanup function for potential cancellation
		const timeoutId = setTimeout(cleanup, animDuration);
		this.runningAnimations.set(element, { timeoutId, cleanup });
	},

	/**
	 * Slide element up (hide) with animation
	 * @param {Element} element - DOM element to animate
	 * @param {string|number} duration - Animation duration ('fast', 'normal', 'slow' or milliseconds)
	 * @param {function} callback - Optional callback function when animation completes
	 */
	slideUp: function(element, duration, callback) {
		if (!element) {
			console.warn('SlideAnimations.slideUp: No element provided');
			return;
		}
		
		// Stop any existing animation on this element
		this.stop(element);
		
		// Convert duration string to milliseconds
		const animDuration = this.getDuration(duration);
		
		// Store original styles
		const originalStyles = {
			display: element.style.display,
			overflow: element.style.overflow,
			height: element.style.height,
			transition: element.style.transition
		};
		
		// Get current height before hiding
		const currentHeight = element.scrollHeight;
		
		// Set initial state for animation
		element.style.overflow = 'hidden';
		element.style.height = currentHeight + 'px';
		element.style.transition = `height ${animDuration}ms ease-out`;
		
		// Force reflow to ensure initial state is applied
		element.offsetHeight;
		
		// Animate to zero height
		element.style.height = '0px';
		
		// Set up cleanup function
		const cleanup = () => {
			element.style.display = 'none';
			element.style.height = originalStyles.height || '';
			element.style.overflow = originalStyles.overflow || '';
			element.style.transition = originalStyles.transition || '';
			
			// Remove from running animations map
			this.runningAnimations.delete(element);
			
			if (callback && typeof callback === 'function') {
				try {
					callback.call(element);
				} catch (e) {
					console.error('SlideAnimations callback error:', e);
				}
			}
		};
		
		// Store cleanup function for potential cancellation
		const timeoutId = setTimeout(cleanup, animDuration);
		this.runningAnimations.set(element, { timeoutId, cleanup });
	},

	/**
	 * Stop all running animations on an element
	 * @param {Element} element - DOM element to stop animations on
	 */
	stop: function(element) {
		if (!element) return;
		
		const animationData = this.runningAnimations.get(element);
		if (animationData) {
			// Clear the timeout
			clearTimeout(animationData.timeoutId);
			
			// Run cleanup immediately
			animationData.cleanup();
		}
		
		// Clear transition to immediately stop any CSS animation
		element.style.transition = '';
		
		// Force reflow to apply changes immediately
		element.offsetHeight;
	},

	/**
	 * Check if element has running animation
	 * @param {Element} element - DOM element to check
	 * @returns {boolean} - True if element has running animation
	 */
	isAnimating: function(element) {
		return this.runningAnimations.has(element);
	}
};

/**
 * Argon Theme Menu Module
 * Handles rendering and interaction of the main navigation menu and sidebar
 */
return baseclass.extend({
	/**
	 * Initialize the menu module
	 * Load menu data and trigger rendering
	 */
	__init__: function () {
		this.bindSidebarToggle();
		this.fitSidebarHostname();
		document.addEventListener('click', L.bind(this.handleLogScroll, this), true);
		ui.menu.load().then(L.bind(this.render, this));
	},

	/**
	 * Main render function for the menu system
	 * @param {Object} tree - Menu tree structure from LuCI
	 */
	fitSidebarHostname: function () {
		const brand = document.querySelector('.sidenav-header .brand');
		if (!brand || !document.fonts)
			return;

		document.fonts.ready.then(() => {
			const style = window.getComputedStyle(brand);
			const context = document.createElement('canvas').getContext('2d');
			if (!context)
				return;
			context.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
			const width = context.measureText(brand.textContent).width;
			if (width > 0)
				brand.style.setProperty('--hostname-ems', width / parseFloat(style.fontSize));
		});
	},

	render: function (tree) {
		var node = tree;
		var url = '';

		this.renderModeMenu(node);

		// Render tab menu if we're deep enough in the navigation hierarchy
		if (L.env.dispatchpath.length >= 3) {
			for (var i = 0; i < 3 && node; i++) {
				node = node.children ? node.children[L.env.dispatchpath[i]] : null;
				url = url + (url ? '/' : '') + L.env.dispatchpath[i];
			}

			if (node) {
				this.renderTabMenu(node, url);
			}
		}


		// Initialize circular progress bars
		this.initCircularProgressBars();
		this.initQuickFileFrame();
	},

	bindSidebarToggle: function () {
		const trigger = document.querySelector('.showSide');
		const sidebar = document.getElementById('mainmenu');
		const close = sidebar?.querySelector('.sidebar-close');
		const mask = document.querySelector('.darkMask');
		const pane = document.querySelector('.main-right');
		if (!trigger || !close || !mask || !pane)
			return;

		const mobile = matchMedia('(max-width: 768px)');
		let open = false;
		let background = [];

		function setOpen(show) {
			open = show && mobile.matches;
			for (const node of [trigger, sidebar, mask, pane])
				node.classList.toggle('active', open);
			trigger.setAttribute('aria-expanded', String(open));
			sidebar.inert = mobile.matches && !open;
			sidebar.setAttribute('role', open ? 'dialog' : 'navigation');
			if (open) {
				sidebar.setAttribute('aria-modal', 'true');
				close.focus({ preventScroll: true });
				// The mask lives inside .main-right and must remain clickable.
				background = Array.from(document.querySelectorAll('.skip-link, .main-right > header, #maincontent'))
					.filter(node => !node.inert);
				background.forEach(node => { node.inert = true; });
			} else {
				sidebar.removeAttribute('aria-modal');
				background.forEach(node => { node.inert = false; });
				background = [];
			}
		}

		function dismiss() {
			setOpen(false);
			trigger.focus({ preventScroll: true });
		}

		setOpen(false);
		trigger.addEventListener('click', () => { if (!open) setOpen(true); });
		close.addEventListener('click', dismiss);
		mask.addEventListener('click', dismiss);
		document.addEventListener('argon-view-committed', () => { if (open) setOpen(false); });
		document.addEventListener('focusin', ev => {
			if (open && ev.target.closest('#modal_overlay'))
				setOpen(false);
		});
		document.addEventListener('keydown', ev => {
			if (!open || document.body.classList.contains('modal-overlay-active'))
				return;
			if (ev.key === 'Escape') {
				ev.preventDefault();
				dismiss();
			} else if (ev.key === 'Tab') {
				const items = Array.from(sidebar.querySelectorAll('a[href], button:not(:disabled)'))
					.filter(node => !node.closest('[inert]') && node.getClientRects().length);
				const first = items[0], last = items[items.length - 1];
				if (first && document.activeElement === (ev.shiftKey ? first : last)) {
					ev.preventDefault();
					(ev.shiftKey ? last : first).focus();
				}
			}
		});
		mobile.addEventListener('change', () => {
			const inDrawer = sidebar.contains(document.activeElement);
			const wasToggle = document.activeElement === trigger || document.activeElement === close;
			setOpen(false);
			if (mobile.matches && inDrawer)
				trigger.focus();
			else if (!mobile.matches && wasToggle)
				sidebar.querySelector('.nav button, .nav a, .brand')?.focus();
		});
	},

	/**
	 * Keep QuickFile directory navigation from moving the outer page.
	 */
	initQuickFileFrame: function () {
		if (document.body.dataset.page !== 'admin-system-quickfile') {
			return;
		}

		var bindFrame = function (iframe) {
			if (!iframe || iframe.dataset.argonQuickFileBound) {
				return;
			}

			iframe.dataset.argonQuickFileBound = 'true';
			var bindNavigationFix = function () {
				var doc = iframe.contentDocument;

				if (!doc || doc.documentElement.dataset.argonNavigationFix) {
					return;
				}

				doc.documentElement.dataset.argonNavigationFix = 'true';
				var savedScroll = null;

				var captureScroll = function () {
					var main = document.querySelector('.main');
					var content = document.querySelector('.main-right');
					var scrollingElement = document.scrollingElement;
					var innerFileArea = doc.querySelector('.file-area');
					var innerScrollingElement = doc.scrollingElement;

					savedScroll = {
						mainTop: main ? main.scrollTop : 0,
						mainLeft: main ? main.scrollLeft : 0,
						contentTop: content ? content.scrollTop : 0,
						contentLeft: content ? content.scrollLeft : 0,
						documentTop: scrollingElement ? scrollingElement.scrollTop : 0,
						documentLeft: scrollingElement ? scrollingElement.scrollLeft : 0,
						frameTop: innerScrollingElement ? innerScrollingElement.scrollTop : 0,
						frameLeft: innerScrollingElement ? innerScrollingElement.scrollLeft : 0,
						fileTop: innerFileArea ? innerFileArea.scrollTop : 0,
						fileLeft: innerFileArea ? innerFileArea.scrollLeft : 0
					};
				};

				var restoreScroll = function () {
					if (!savedScroll) {
						return;
					}

					var main = document.querySelector('.main');
					var content = document.querySelector('.main-right');
					var scrollingElement = document.scrollingElement;
					var innerFileArea = doc.querySelector('.file-area');
					var innerScrollingElement = doc.scrollingElement;

					if (main) {
						main.scrollTop = savedScroll.mainTop;
						main.scrollLeft = savedScroll.mainLeft;
					}
					if (content) {
						content.scrollTop = savedScroll.contentTop;
						content.scrollLeft = savedScroll.contentLeft;
					}
					if (scrollingElement) {
						scrollingElement.scrollTop = savedScroll.documentTop;
						scrollingElement.scrollLeft = savedScroll.documentLeft;
					}
					if (innerScrollingElement) {
						innerScrollingElement.scrollTop = savedScroll.frameTop;
						innerScrollingElement.scrollLeft = savedScroll.frameLeft;
					}
					if (innerFileArea) {
						innerFileArea.scrollTop = savedScroll.fileTop;
						innerFileArea.scrollLeft = savedScroll.fileLeft;
					}
				};

				doc.addEventListener('click', function (ev) {
					var folderLink = ev.target.closest('tr[data-isdir="1"] a[href="#"]');
					var breadcrumb = ev.target.closest('#breadcrumb li, #breadcrumb span');

					if (!folderLink && !breadcrumb) {
						return;
					}

					if (folderLink) {
						ev.preventDefault();
					}

					captureScroll();
					requestAnimationFrame(restoreScroll);
					setTimeout(restoreScroll, 50);
					setTimeout(restoreScroll, 250);
					setTimeout(function () {
						restoreScroll();
						savedScroll = null;
					}, 500);
				}, true);

				var tableBody = doc.getElementById('file-table-body');
				if (tableBody) {
					new MutationObserver(function () {
						requestAnimationFrame(restoreScroll);
					}).observe(tableBody, { childList: true });
				}
			};

			iframe.addEventListener('load', bindNavigationFix);
			if (iframe.contentDocument && iframe.contentDocument.readyState === 'complete') {
				bindNavigationFix();
			}
		};

		var iframe = document.querySelector('.iframe-container iframe');
		if (iframe) {
			bindFrame(iframe);
		}

		var observer = new MutationObserver(function () {
			var frame = document.querySelector('.iframe-container iframe');
			if (frame) {
				bindFrame(frame);
				observer.disconnect();
			}
		});
		observer.observe(document.getElementById('view') || document.body, {
			childList: true,
			subtree: true
		});
	},

	/**
	 * Keep log navigation inside the main content scroller.
	 * @param {Event} ev - Click event from a log scroll button
	 */
	handleLogScroll: function (ev) {
		var button = ev.target.closest('#scrollDownButton, #scrollUpButton');

		if (!button) {
			return;
		}

		var main = document.querySelector('.main');
		var content = document.querySelector('.main-right');
		var scrollingElement = document.scrollingElement;

		if (!content) {
			return;
		}

		ev.preventDefault();
		ev.stopImmediatePropagation();

		if (main) {
			main.scrollTop = 0;
			main.scrollLeft = 0;
		}
		if (scrollingElement) {
			scrollingElement.scrollTop = 0;
			scrollingElement.scrollLeft = 0;
		}

		content.scrollLeft = 0;
		content.scrollTop = button.id === 'scrollDownButton'
			? content.scrollHeight - content.clientHeight
			: 0;
		button.blur();
	},

	/**
	 * Updates a single progress bar's appearance based on its data.
	 */
	updateProgressBarAppearance: function(bar) {
		const innerDiv = bar.querySelector('div');
		if (!innerDiv) return;

		const progressPercentage = innerDiv.style.width;
		const title = bar.getAttribute('title') || '';
		const percentageMatch = title.match(/\((\d+\.?\d*|\d+)%\)/);
		
		let percentageText = progressPercentage;
		if (percentageMatch && percentageMatch[0]) {
			percentageText = percentageMatch[0].replace(/[()]/g, '');
		}

		// Update the data element text
		const item = bar.closest('.cbi-progressbar-item');
		if (item) {
			const dataEl = item.querySelector('.cbi-progressbar-data');
			if (dataEl) {
				let titleText = title.replace(/\s*\([^)]*\)$/, '');
				if (dataEl.textContent !== titleText) {
					dataEl.textContent = titleText;
				}
			}
		}

		if (bar.style.getPropertyValue('--progress') !== progressPercentage) {
			bar.style.setProperty('--progress', progressPercentage);
		}
		
		if (innerDiv.textContent !== percentageText) {
			innerDiv.textContent = percentageText;
		}
	},

	/**
	 * Sets up observers for a specific progress bar to handle dynamic updates.
	 */
	setupProgressBar: function(bar) {
		if (bar.dataset.progressObserverAttached) return;

		const observer = new MutationObserver(L.bind(this.updateProgressBarAppearance, this, bar));

		const innerDiv = bar.querySelector('div');
		if (innerDiv) {
			observer.observe(bar, { attributes: true, attributeFilter: ['title'] });
			observer.observe(innerDiv, { attributes: true, attributeFilter: ['style'] });
			bar.dataset.progressObserverAttached = 'true';
		}
		
		// Initial update
		this.updateProgressBarAppearance(bar);
	},

	/**
	 * Initializes circular progress bars and sets up a MutationObserver to detect new ones.
	 */
	initCircularProgressBars: function() {
		if (!['admin-status-overview', ''].includes(document.body.dataset.page)) {
			return;
		}
		const setup = L.bind(this.setupProgressBar, this);
		const transform = L.bind(this.transformProgressbarTable, this);

		// Initial run for existing elements
		document.querySelectorAll('table.table').forEach(transform);
		document.querySelectorAll('.cbi-progressbar').forEach(setup);

		const observer = new MutationObserver(function(mutations) {
			mutations.forEach(function(mutation) {
				mutation.addedNodes.forEach(function(node) {
					if (node.nodeType !== Node.ELEMENT_NODE) return;

					// If a table is added, try to transform it
					if (node.tagName === 'TABLE' && node.classList.contains('table')) {
						transform(node);
					} else if (node.querySelectorAll) {
						node.querySelectorAll('table.table').forEach(transform);
					}

					// If a progressbar is added, set it up
					if (node.classList.contains('cbi-progressbar')) {
						setup(node);
					} else if (node.querySelectorAll) {
						node.querySelectorAll('.cbi-progressbar').forEach(setup);
					}
				});
			});
		});
		observer.observe(document.body, { childList: true, subtree: true });
	},

	transformProgressbarTable: function(table) {
		// Check if the first row looks like a progress bar row
		const firstRow = table.querySelector('tr');
		if (!firstRow || !firstRow.querySelector('.cbi-progressbar')) {
			return; // Not a progress bar table
		}

		// Check if we haven't transformed this table already
		if (table.dataset.transformed === 'true') {
			return;
		}

		const parent = table.parentNode;
		const container = document.createElement('div');
		container.className = 'cbi-progressbar-grid';

		const rows = table.querySelectorAll('tr');
		rows.forEach(row => {
			const labelTd = row.cells[0];
			const progressTd = row.cells[1];

			if (labelTd && progressTd && progressTd.querySelector('.cbi-progressbar')) {
				const item = document.createElement('div');
				item.className = 'cbi-progressbar-item';

				const label = document.createElement('div');
				label.className = 'cbi-progressbar-label';
				label.textContent = labelTd.textContent.trim();

				const progressbar = progressTd.querySelector('.cbi-progressbar');

				const data = document.createElement('div');
				data.className = 'cbi-progressbar-data';
				let titleText = progressbar.getAttribute('title') || '';
				data.textContent = titleText.replace(/\s*\([^)]*\)$/, '');

				item.appendChild(progressbar); // Move the progressbar
				item.appendChild(label);
				item.appendChild(data);
				container.appendChild(item);
			}
		});

		if (container.children.length > 0) {
			parent.insertBefore(container, table);
			table.style.display = 'none'; // Hide the original table
			table.dataset.transformed = 'true';
		}
	},

	/**
	 * Handle menu expand/collapse functionality
	 * Manages the sliding animation and active states of menu items
	 * @param {Event} ev - Click event from menu item
	 */
	handleMenuExpand: function (ev) {
		const target = ev.currentTarget;
		const submenu = target.nextElementSibling;
		const expand = target.getAttribute('aria-expanded') !== 'true';
		document.querySelectorAll('#mainmenu .nav > li > ul.active').forEach(ul => {
			SlideAnimations.stop(ul);
			ul.classList.remove('active');
			ul.previousElementSibling.classList.remove('active');
			ul.previousElementSibling.setAttribute('aria-expanded', 'false');
			ul.inert = true;
			SlideAnimations.slideUp(ul, 'fast');
		});
		if (expand) {
			target.classList.add('active');
			target.setAttribute('aria-expanded', 'true');
			submenu.classList.add('active');
			submenu.inert = false;
			SlideAnimations.slideDown(submenu, 'fast');
		}

		// Prevent default link behavior and event bubbling
		ev.preventDefault();
		ev.stopPropagation();
	},

	/**
	 * Render the main navigation menu
	 * Creates hierarchical menu structure with active states and click handlers
	 * @param {Object} tree - Menu tree node to render
	 * @param {string} url - Base URL for menu items
	 * @param {number} level - Current nesting level (0-based)
	 * @returns {Element} - Generated menu element
	 */
	renderMainMenu: function (tree, url, level) {
		var currentLevel = (level || 0) + 1;
		var menuContainer = E('ul', { 'class': level ? 'slide-menu' : 'nav' });
		var children = ui.menu.getChildren(tree);

		// Don't render empty menus or menus deeper than 2 levels
		if (children.length === 0 || currentLevel > 2) {
			return E([]);
		}

		// Generate menu items for each child
		for (var i = 0; i < children.length; i++) {
			var child = children[i];
			var isActive = (
				(L.env.dispatchpath[currentLevel] === child.name) && 
				(L.env.dispatchpath[currentLevel - 1] === tree.name)
			);
			
			// Recursively render submenu
			var submenu = this.renderMainMenu(child, url + '/' + child.name, currentLevel);
			var hasChildren = submenu.children.length > 0;
			
			if (hasChildren) {
				submenu.id = 'argon-submenu-' + child.name;
				submenu.classList.toggle('active', isActive);
				submenu.inert = !isActive;
			}
			const menuItem = E('li', { 'class': hasChildren ? 'slide' : (isActive ? 'active' : null) }, [
				E(hasChildren ? 'button' : 'a', {
					'type': hasChildren ? 'button' : null,
					'href': hasChildren ? null : L.url(url, child.name),
					'aria-expanded': hasChildren ? String(isActive) : null,
					'aria-controls': hasChildren ? submenu.id : null,
					'click': hasChildren ? this.handleMenuExpand.bind(this) : null,
					'class': (hasChildren ? 'menu' : 'food') + (isActive ? ' active' : ''),
					'data-title': child.title.replace(/ /g, "_"),
				}, [_(child.title)]),
				submenu
			]);
			menuContainer.appendChild(menuItem);
		}

		// Append to main menu container if this is the top level
		if (currentLevel === 1) {
			var mainMenuElement = document.querySelector('#mainmenu');
			if (mainMenuElement) {
				mainMenuElement.appendChild(menuContainer);
				mainMenuElement.style.display = '';
			}
		}
		
		return menuContainer;
	},

	renderModeMenu: function (tree) {
		var menu = document.querySelector('#modemenu');
		var children = ui.menu.getChildren(tree);

		for (var i = 0; i < children.length; i++) {
			var isActive = (L.env.requestpath.length ? children[i].name == L.env.requestpath[0] : i == 0);
			if (i > 0)
				menu.appendChild(E([], ['\u00a0|\u00a0']));
			menu.appendChild(E('li', {}, [
				E('a', {
					'href': L.url(children[i].name),
					'class': isActive ? 'active' : null
				}, [_(children[i].title)])
			]));
			if (isActive)
				this.renderMainMenu(children[i], children[i].name);
		}
		if (menu.children.length > 1)
			menu.style.display = '';
	},

	/**
	 * Render tab navigation menu
	 * Creates horizontal tab menu for deeper navigation levels
	 * @param {Object} tree - Menu tree node to render
	 * @param {string} url - Base URL for tab items
	 * @param {number} level - Current nesting level (0-based)
	 * @returns {Element} - Generated tab menu element
	 */
	renderTabMenu: function (tree, url, level) {
		var container = document.querySelector('#tabmenu');
		var currentLevel = (level || 0) + 1;
		var tabContainer = E('ul', { 'class': 'tabs' });
		var children = ui.menu.getChildren(tree);
		var activeNode = null;

		// Don't render empty tab menus
		if (children.length === 0) {
			return E([]);
		}

		// Generate tab items for each child
		for (var i = 0; i < children.length; i++) {
			var child = children[i];
			var isActive = (L.env.dispatchpath[currentLevel + 2] === child.name);
			var activeClass = isActive ? ' active' : '';
			var className = 'tabmenu-item-%s %s'.format(child.name, activeClass);

			var tabItem = E('li', { 'class': className }, [
				E('a', { 'href': L.url(url, child.name) }, [_(child.title)])
			]);
			
			tabContainer.appendChild(tabItem);

			// Store reference to active node for recursive rendering
			if (isActive) {
				activeNode = child;
			}
		}

		// Append tab container to main tab menu element
		if (container) {
			container.appendChild(tabContainer);
			container.style.display = '';

			// Recursively render nested tab menus if there's an active node
			if (activeNode)
				this.renderTabMenu(activeNode, url + '/' + activeNode.name, currentLevel);
		}

		return tabContainer;
	}
});
