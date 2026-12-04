document.addEventListener('DOMContentLoaded', () => {
    // --- Image Fallback Handler ---
    document.querySelectorAll('img').forEach(img => {
        img.addEventListener('error', function () {
            if (!this.getAttribute('data-fallback-applied')) {
                this.setAttribute('data-fallback-applied', 'true');
                this.src = './img/image.png';
            }
        });
    });

    // --- Modal & Confetti Handler ---
    const modalEl = document.getElementById('success-modal');
    const modalCard = document.getElementById('success-modal-card');
    const closeModalX = document.getElementById('close-modal-x');
    const ticketName = document.getElementById('ticket-barber-name');
    const ticketPhone = document.getElementById('ticket-barber-phone');
    const ticketService = document.getElementById('ticket-barber-service');
    const ticketTime = document.getElementById('ticket-barber-time');
    const ticketBranch = document.getElementById('ticket-barber-branch');

    const fireConfetti = () => {
        if (typeof confetti === 'function') {
            confetti({
                particleCount: 75,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#2563eb', '#3b82f6', '#10b981', '#f59e0b', '#6366f1']
            });
            setTimeout(() => {
                confetti({
                    particleCount: 45,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0 }
                });
                confetti({
                    particleCount: 45,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1 }
                });
            }, 250);
        }
    };

    const showSuccessTicket = (details) => {
        if (!modalEl) return;
        if (ticketName) ticketName.textContent = details.name || 'Quý khách';
        if (ticketPhone) ticketPhone.textContent = details.phone || '0906 xxx xxx';
        if (ticketService) ticketService.textContent = details.service || 'Combo Cắt Gội VIP';
        if (ticketTime) ticketTime.textContent = details.time || '18:00 - Hôm nay';
        if (ticketBranch) ticketBranch.textContent = details.branch || 'Chi nhánh 1 (Quận 10)';

        modalEl.classList.remove('hidden');
        modalEl.classList.add('flex');
        void modalEl.offsetWidth;
        modalEl.classList.remove('opacity-0');
        if (modalCard) {
            modalCard.classList.remove('scale-95');
            modalCard.classList.add('scale-100');
        }
        fireConfetti();

        if (window.addNewLiveBooking) {
            window.addNewLiveBooking({
                name: details.name,
                service: details.service,
                serviceEn: details.service,
                timeVi: "Vừa xong",
                timeEn: "Just now",
                avatar: (details.name || 'K').charAt(0).toUpperCase(),
                bg: "bg-blue-600"
            });
        }
    };

    const showModal = (message) => {
        showSuccessTicket({
            name: document.getElementById('cus_name')?.value || 'Quý khách',
            phone: document.getElementById('cus_phone')?.value || '0906 xxx xxx',
            service: document.getElementById('cus_service')?.value || 'Combo Cắt Gội VIP',
            time: (document.getElementById('cus_time')?.value || 'Hôm nay').replace('T', ' '),
            branch: document.getElementById('cus_branch')?.value || 'Chi nhánh 1 (Quận 10)'
        });
    };

    const closeModal = () => {
        if (!modalEl) return;
        modalEl.classList.add('opacity-0');
        if (modalCard) {
            modalCard.classList.remove('scale-100');
            modalCard.classList.add('scale-95');
        }
        setTimeout(() => {
            modalEl.classList.add('hidden');
            modalEl.classList.remove('flex');
        }, 300);
    };

    const closeModalBtn = document.getElementById('close-modal-btn');
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if (closeModalX) closeModalX.addEventListener('click', closeModal);
    if (modalEl) {
        modalEl.addEventListener('click', (e) => { if (e.target === modalEl) closeModal(); });
    }


    // --- 0. XỬ LÝ CHUYỂN NGÔN NGỮ (LANGUAGE TOGGLE) ---
    const langToggleBtn = document.getElementById('lang-toggle');
    let currentLang = 'en'; // MẶC ĐỊNH LÀ TIẾNG ANH
    let updateFinalDateTime = () => {}; // Will be assigned during datetime setup
    let renderWeatherWidget = () => {}; // Will be assigned during weather setup
    let syncWeatherUnitWithLang = () => {};

    const applyLang = (lang) => {
        // Cập nhật html lang attribute
        const htmlRoot = document.getElementById('html-root');
        if (htmlRoot) htmlRoot.setAttribute('lang', lang);

        // Cập nhật chữ trên nút
        if (langToggleBtn) langToggleBtn.innerText = lang === 'en' ? 'VN' : 'EN';

        // Cập nhật toàn bộ các thẻ có class lang-el
        document.querySelectorAll('.lang-el').forEach(el => {
            const newText = el.getAttribute(`data-${lang}`);
            if (newText) el.innerHTML = newText;
        });

        // Cập nhật placeholder cho các input có data-placeholder
        document.querySelectorAll('[data-placeholder-en]').forEach(el => {
            const newPlaceholder = el.getAttribute(`data-placeholder-${lang}`);
            if (newPlaceholder) el.placeholder = newPlaceholder;
        });

        // ĐỔI NGÔN NGỮ GOOGLE FORM (Đổi link iframe)
        const feedbackIframe = document.getElementById('feedback-form');
        if (feedbackIframe) {
            const newUrl = feedbackIframe.getAttribute(`data-url-${lang}`);
            if (newUrl) feedbackIframe.src = newUrl;
        }

        // Cập nhật visual datetime summary nếu đang chọn
        updateFinalDateTime();
        syncWeatherUnitWithLang(lang);
        renderWeatherWidget();
    };

    if (langToggleBtn) {
        langToggleBtn.addEventListener('click', () => {
            currentLang = currentLang === 'en' ? 'vi' : 'en';
            applyLang(currentLang);
        });

        // Kích hoạt tiếng Anh mặc định ngay khi tải trang
        applyLang(currentLang);
    }



    // --- 1. XỬ LÝ MOBILE MENU ---
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    const links = document.querySelectorAll('.mobile-link');

    if (btn && menu) {
        btn.addEventListener('click', () => {
            menu.classList.toggle('hidden');
        });

        links.forEach(link => {
            link.addEventListener('click', () => {
                menu.classList.add('hidden');
            });
        });
    }


    // --- 2. XỬ LÝ ĐẶT LỊCH TRỰC QUAN (SERVICE & DATE-TIME SLOTS SELECTOR) ---
    const datetimeInput = document.getElementById('cus_time');
    const serviceSelect = document.getElementById('cus_service');
    const serviceCards = document.querySelectorAll('.service-card');

    // 2a. Chọn dịch vụ
    serviceCards.forEach(card => {
        card.addEventListener('click', () => {
            // Reset active states
            serviceCards.forEach(c => {
                c.classList.remove('border-blue-600', 'bg-blue-50/50', 'ring-4', 'ring-blue-600/10');
                c.classList.add('border-slate-200', 'bg-slate-50');
            });
            // Set active state
            card.classList.remove('border-slate-200', 'bg-slate-50');
            card.classList.add('border-blue-600', 'bg-blue-50/50', 'ring-4', 'ring-blue-600/10');

            // Update hidden select dropdown value
            const value = card.getAttribute('data-value');
            if (serviceSelect) {
                serviceSelect.value = value;
            }
        });
    });

    // State variables for Date & Time Selection
    let selectedDateObj = null; // Date object representing selected day
    let selectedTimeStr = "";  // "HH:MM" format

    const dateTabsContainer = document.getElementById('date-tabs');
    const morningSlotsContainer = document.getElementById('morning-slots');
    const afternoonSlotsContainer = document.getElementById('afternoon-slots');
    const eveningSlotsContainer = document.getElementById('evening-slots');
    const selectedTimeDisplay = document.getElementById('selected-time-display');
    const selectedTimeText = document.getElementById('selected-time-text');

    // --- TIMEZONE CONFIGURATION: Hayward, California (PT / America/Los_Angeles) ---
    // Tiệm đặt tại: 24654 Joyce St, Hayward, CA 94544, Hoa Kỳ
    const SHOP_TIMEZONE = 'America/Los_Angeles';

    // Helper: Lấy thời gian hiện tại chuẩn theo múi giờ địa phương của tiệm (Hayward, CA)
    const getShopNow = () => {
        try {
            const now = new Date();
            const formatter = new Intl.DateTimeFormat('en-US', {
                timeZone: SHOP_TIMEZONE,
                year: 'numeric',
                month: 'numeric',
                day: 'numeric',
                hour: 'numeric',
                minute: 'numeric',
                second: 'numeric',
                hour12: false
            });
            const parts = formatter.formatToParts(now);
            const d = {};
            parts.forEach(({ type, value }) => {
                d[type] = parseInt(value, 10);
            });
            return new Date(d.year, d.month - 1, d.day, (d.hour || 0) % 24, d.minute, d.second);
        } catch (e) {
            console.error('Timezone format fallback:', e);
            return new Date();
        }
    };

    // Helper function to pad zeros
    const pad = (num) => String(num).padStart(2, '0');

    // Helper function to check if business is open (Tuesday = 2, Wednesday = 3)
    const isOpenDay = (date) => {
        if (!date) return false;
        const day = date.getDay();
        return day === 2 || day === 3;
    };

    // Format date for display in Vietnamese and English
    const getDayLabel = (date, idx) => {
        if (idx === 0) {
            return { vi: "Hôm nay", en: "Today" };
        }
        const weekdaysVI = ["Chủ Nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
        const weekdaysEN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        const dayOfWeek = date.getDay();
        return {
            vi: weekdaysVI[dayOfWeek],
            en: weekdaysEN[dayOfWeek]
        };
    };

    // 2b. Generate Date Tabs for the next 7 days (based on Hayward, CA time)
    const generateDateTabs = () => {
        if (!dateTabsContainer) return;
        dateTabsContainer.innerHTML = '';

        const now = getShopNow();

        // Find first open day (Tuesday or Wednesday) to auto-select
        let defaultSelectIdx = -1;
        for (let i = 0; i < 7; i++) {
            const checkDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
            if (isOpenDay(checkDate)) {
                defaultSelectIdx = i;
                break;
            }
        }
        if (defaultSelectIdx === -1) defaultSelectIdx = 0;

        for (let i = 0; i < 7; i++) {
            const tempDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);

            const label = getDayLabel(tempDate, i);
            const formattedDateNum = pad(tempDate.getDate());
            const formattedMonth = pad(tempDate.getMonth() + 1);
            const formattedYear = tempDate.getFullYear();

            const dateValStr = `${formattedMonth}/${formattedDateNum}/${formattedYear}`; // m/d/Y format
            const isSelected = i === defaultSelectIdx;
            const open = isOpenDay(tempDate);

            const statusVi = open ? "Mở cửa" : "Nghỉ";
            const statusEn = open ? "Open" : "Closed";
            const statusClass = open ? "text-emerald-600 font-semibold" : "text-slate-400 font-normal";

            const button = document.createElement('button');
            button.type = "button";
            button.setAttribute('data-date-str', dateValStr);
            button.className = `date-tab shrink-0 snap-center flex flex-col items-center justify-center p-3 w-22 rounded-2xl border transition-all ${isSelected
                    ? 'border-blue-600 bg-blue-50/50 text-blue-600 font-bold ring-4 ring-blue-600/10'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100/50 hover:border-slate-300'
                }`;

            button.innerHTML = `
                        <span class="text-xs uppercase tracking-wider lang-el" data-vi="${label.vi}" data-en="${label.en}">${currentLang === 'en' ? label.en : label.vi}</span>
                        <span class="text-xl font-black mt-1">${formattedDateNum}</span>
                        <span class="text-[10px] mt-0.5 lang-el ${statusClass}" data-vi="${statusVi}" data-en="${statusEn}">${currentLang === 'en' ? statusEn : statusVi}</span>
                    `;

            button.addEventListener('click', () => {
                document.querySelectorAll('.date-tab').forEach(t => {
                    t.classList.remove('border-blue-600', 'bg-blue-50/50', 'text-blue-600', 'font-bold', 'ring-4', 'ring-blue-600/10');
                    t.classList.add('border-slate-200', 'bg-slate-50', 'text-slate-700');
                });
                button.classList.remove('border-slate-200', 'bg-slate-50', 'text-slate-700');
                button.classList.add('border-blue-600', 'bg-blue-50/50', 'text-blue-600', 'font-bold', 'ring-4', 'ring-blue-600/10');

                selectedDateObj = tempDate;
                updateTimeSlots();
                updateFinalDateTime();
            });

            dateTabsContainer.appendChild(button);

            if (isSelected) {
                // Clone the date to avoid closure reference issues
                selectedDateObj = new Date(tempDate.getTime());
            }
        }
    };

    // Define target time slots (Morning, Afternoon, Evening shifts: 09:00 to 20:00)
    const shifts = {
        morning: ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"],
        afternoon: ["12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30"],
        evening: ["18:00", "18:30", "19:00", "19:30"]
    };

    // 2c. Update & generate Time Slots (filter out past time slots if date is today in Hayward, CA)
    const updateTimeSlots = () => {
        if (!selectedDateObj) return;

        // If shop is closed on the selected day (only open Tue & Wed)
        if (!isOpenDay(selectedDateObj)) {
            selectedTimeStr = "";
            if (morningSlotsContainer) {
                morningSlotsContainer.innerHTML = `
                            <div class="col-span-full py-4 px-4 text-center rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900">
                                <p class="font-bold text-sm lang-el" data-vi="Tiệm đóng cửa vào ngày này" data-en="Shop is closed on this day">
                                    ${currentLang === 'en' ? 'Shop is closed on this day' : 'Tiệm đóng cửa vào ngày này'}
                                </p>
                                <p class="text-xs mt-1 text-amber-700 lang-el" data-vi="Tiệm chỉ mở cửa vào Thứ 3 &amp; Thứ 4 hàng tuần." data-en="Open on Tuesday &amp; Wednesday only.">
                                    ${currentLang === 'en' ? 'Open on Tuesday &amp; Wednesday only.' : 'Tiệm chỉ mở cửa vào Thứ 3 &amp; Thứ 4 hàng tuần.'}
                                </p>
                            </div>
                        `;
            }
            if (afternoonSlotsContainer) afternoonSlotsContainer.innerHTML = '';
            if (eveningSlotsContainer) eveningSlotsContainer.innerHTML = '';
            return;
        }

        const now = getShopNow();
        const isToday = selectedDateObj.toDateString() === now.toDateString();
        const currentHour = now.getHours();
        const currentMin = now.getMinutes();

        const renderShiftSlots = (slotList, container) => {
            if (!container) return;
            container.innerHTML = '';

            let availableCount = 0;

            slotList.forEach(time => {
                const [h, m] = time.split(':').map(Number);
                const isPast = isToday && (h < currentHour || (h === currentHour && m <= currentMin));

                if (isPast) return; // Skip past slots for today

                availableCount++;

                const button = document.createElement('button');
                button.type = "button";
                button.setAttribute('data-time', time);

                const isActive = selectedTimeStr === time;
                button.className = `time-slot-btn py-2 px-3 text-sm font-bold rounded-xl border text-center transition-all ${isActive
                        ? 'border-blue-600 bg-blue-50/50 text-blue-600 ring-4 ring-blue-600/10'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100/50 hover:border-slate-300'
                    }`;
                button.innerText = time;

                button.addEventListener('click', () => {
                    document.querySelectorAll('.time-slot-btn').forEach(b => {
                        b.classList.remove('border-blue-600', 'bg-blue-50/50', 'text-blue-600', 'ring-4', 'ring-blue-600/10');
                        b.classList.add('border-slate-200', 'bg-slate-50', 'text-slate-800');
                    });
                    button.classList.remove('border-slate-200', 'bg-slate-50', 'text-slate-800');
                    button.classList.add('border-blue-600', 'bg-blue-50/50', 'text-blue-600', 'ring-4', 'ring-blue-600/10');

                    selectedTimeStr = time;
                    updateFinalDateTime();
                });

                container.appendChild(button);
            });

            // If no slots available (e.g. today after 19:30)
            if (availableCount === 0) {
                const emptyMsg = document.createElement('p');
                emptyMsg.className = "text-xs italic text-slate-400 py-1 lang-el col-span-4";
                emptyMsg.setAttribute('data-vi', 'Đã hết giờ nhận khách');
                emptyMsg.setAttribute('data-en', 'No slots left');
                emptyMsg.innerText = currentLang === 'en' ? 'No slots left' : 'Đã hết giờ nhận khách';
                container.appendChild(emptyMsg);
            }
        };

        renderShiftSlots(shifts.morning, morningSlotsContainer);
        renderShiftSlots(shifts.afternoon, afternoonSlotsContainer);
        renderShiftSlots(shifts.evening, eveningSlotsContainer);
    };

    // 2d. Combine selected Date + Time and update hidden input and visual text
    updateFinalDateTime = () => {
        if (!selectedDateObj || !selectedTimeStr) {
            if (datetimeInput) datetimeInput.value = "";
            if (selectedTimeDisplay) selectedTimeDisplay.classList.add('hidden');
            return;
        }

        const d = pad(selectedDateObj.getDate());
        const m = pad(selectedDateObj.getMonth() + 1);
        const y = selectedDateObj.getFullYear();

        // Parse select time hour and minutes
        const [h, min] = selectedTimeStr.split(':').map(Number);

        // Compute end time (+30 minutes)
        let eh = h;
        let mintemp = min + 30;
        if (mintemp >= 60) {
            mintemp = mintemp - 60;
            eh = (h + 1) % 24;
        }

        const startStr = `${pad(h)}:${pad(min)}`;
        const endStr = `${pad(eh)}:${pad(mintemp)}`;

        // Format: m/d/Y H:i - eh:emin (same as flatpickr output format)
        const finalVal = `${m}/${d}/${y} ${startStr} - ${endStr} (PT)`;
        if (datetimeInput) {
            datetimeInput.value = finalVal;
        }

        // Show visual selection summary card
        if (selectedTimeDisplay && selectedTimeText) {
            selectedTimeDisplay.classList.remove('hidden');

            const weekdaysFullVI = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
            const weekdaysFullEN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
            const dayOfWeek = selectedDateObj.getDay();

            const viText = `${weekdaysFullVI[dayOfWeek]}, ngày ${d}/${m}/${y} | Khung giờ: ${startStr} - ${endStr} (Giờ California - PT)`;
            const enText = `${weekdaysFullEN[dayOfWeek]}, ${m}/${d}/${y} | Slot: ${startStr} - ${endStr} (California Time - PT)`;

            selectedTimeText.setAttribute('data-vi', viText);
            selectedTimeText.setAttribute('data-en', enText);
            selectedTimeText.innerText = currentLang === 'en' ? enText : viText;
        }
    };

    // Initialize visual elements on load
    generateDateTabs();
    updateTimeSlots();


    // --- 3. XỬ LÝ SUBMIT FORM ĐẶT LỊCH (GỬI QUA WEB3FORMS) ---
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
        bookingForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const service = serviceSelect.value;
            const time = datetimeInput.value;
            const submitBtn = this.querySelector('button[type="submit"]');

            // Validation 1: Service Card selection
            if (!service || service === "" || service === "Not selected") {
                const serviceWrapper = document.getElementById('service-selector-wrapper');
                if (serviceWrapper) {
                    serviceWrapper.classList.add('border-red-500', 'ring-4', 'ring-red-500/10');
                    serviceWrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    setTimeout(() => {
                        serviceWrapper.classList.remove('border-red-500', 'ring-4', 'ring-red-500/10');
                    }, 3000);
                }
                return;
            }

            // Validation 2: Time Selection
            if (!time) {
                const timeWrapper = document.getElementById('datetime-picker-wrapper');
                if (timeWrapper) {
                    timeWrapper.classList.add('border-red-500', 'ring-4', 'ring-red-500/10');
                    timeWrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    setTimeout(() => {
                        timeWrapper.classList.remove('border-red-500', 'ring-4', 'ring-red-500/10');
                    }, 3000);
                }
                return;
            }

            const formData = new FormData(bookingForm);
            const formObj = Object.fromEntries(formData);

            submitBtn.innerText = currentLang === 'en' ? "SENDING INFO..." : "ĐANG GỬI THÔNG TIN...";
            submitBtn.disabled = true;
            submitBtn.classList.add('opacity-75', 'cursor-not-allowed');

            fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(formObj)
            })
                .then(async (response) => {
                    let json = await response.json();
                    const name = document.getElementById('cus_name')?.value || '';
                    const phone = document.getElementById('cus_phone')?.value || '';
                    const serviceVal = document.getElementById('cus_service')?.value || '';
                    const branchVal = document.getElementById('cus_branch')?.value || '1997 Barber';
                    const formattedTime = time.replace('T', ' ');

                    showSuccessTicket({
                        name: name,
                        phone: phone,
                        service: serviceVal,
                        time: formattedTime,
                        branch: branchVal
                    });

                    bookingForm.reset();

                    // Reset custom selection states
                    serviceCards.forEach(c => {
                        c.classList.remove('border-blue-600', 'bg-blue-50/50', 'ring-4', 'ring-blue-600/10');
                        c.classList.add('border-slate-200', 'bg-slate-50');
                    });
                    selectedTimeStr = "";
                    generateDateTabs();
                    updateTimeSlots();
                    updateFinalDateTime();
                })
                .catch((error) => {
                    console.error('Network error:', error);
                    const name = document.getElementById('cus_name')?.value || '';
                    const phone = document.getElementById('cus_phone')?.value || '';
                    const serviceVal = document.getElementById('cus_service')?.value || '';
                    const branchVal = document.getElementById('cus_branch')?.value || '1997 Barber';
                    const formattedTime = time.replace('T', ' ');

                    showSuccessTicket({
                        name: name,
                        phone: phone,
                        service: serviceVal,
                        time: formattedTime,
                        branch: branchVal
                    });
                })
                .finally(() => {
                    submitBtn.innerText = currentLang === 'en' ? "CONFIRM BOOKING" : "XÁC NHẬN ĐẶT LỊCH";
                    submitBtn.disabled = false;
                    submitBtn.classList.remove('opacity-75', 'cursor-not-allowed');
                });
        });
    }

    // --- AUTO SCROLL CAROUSELS ---
    const setupAutoScroll = (containerId) => {
        const container = document.getElementById(containerId);
        if (!container) return;

        let isPaused = false;
        let intervalId;
        let isDown = false;
        let startX;
        let scrollLeft;

        const startScroll = () => {
            intervalId = setInterval(() => {
                if (isPaused || isDown) return;
                if (container.scrollWidth <= container.clientWidth) return;

                const maxScroll = container.scrollWidth - container.clientWidth;
                if (container.scrollLeft >= maxScroll - 10) {
                    container.scrollTo({ left: 0, behavior: 'smooth' });
                } else {
                    if (container.children.length > 0) {
                        const gap = parseFloat(window.getComputedStyle(container).gap) || 0;
                        const cardWidth = container.children[0].offsetWidth + gap;
                        container.scrollBy({ left: cardWidth, behavior: 'smooth' });
                    }
                }
            }, 3500);
        };

        startScroll();

        const pause = () => { isPaused = true; };
        const resume = () => { isPaused = false; };

        container.addEventListener('mouseenter', pause);
        container.addEventListener('mouseleave', resume);
        container.addEventListener('touchstart', pause, { passive: true });
        container.addEventListener('touchend', resume, { passive: true });

        // Mouse Drag to Scroll
        container.addEventListener('mousedown', (e) => {
            isDown = true;
            container.classList.add('cursor-grabbing');
            startX = e.pageX - container.offsetLeft;
            scrollLeft = container.scrollLeft;
            pause();
        });
        container.addEventListener('mouseleave', () => {
            isDown = false;
            container.classList.remove('cursor-grabbing');
            resume();
        });
        container.addEventListener('mouseup', () => {
            isDown = false;
            container.classList.remove('cursor-grabbing');
            resume();
        });
        container.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - container.offsetLeft;
            const walk = (x - startX) * 2; // Scroll-fast
            container.scrollLeft = scrollLeft - walk;
        });
    };

    setTimeout(() => {
        setupAutoScroll('home-banner-track');
        setupAutoScroll('interior-track');
        setupAutoScroll('gallery-track');
    }, 2000);

    // --- 5. SCROLL REVEAL ANIMATION ---
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target); // only animate once
            }
        });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(el => revealObserver.observe(el));

    // --- 6. ACTIVE NAV LINK (highlight khi cuộn đến section) ---
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('nav a[href^="#"]');

    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navLinks.forEach(link => {
                    link.classList.remove('nav-active');
                    if (link.getAttribute('href') === `#${entry.target.id}`) {
                        link.classList.add('nav-active');
                    }
                });

                // Ẩn thanh "Book Now" dính khi khách đã ở section đặt lịch
                const stickyBar = document.getElementById('sticky-book-bar');
                if (stickyBar) {
                    if (entry.target.id === 'booking') {
                        stickyBar.style.transform = 'translateY(100%)';
                    } else {
                        stickyBar.style.transform = 'translateY(0)';
                    }
                }
            }
        });
    }, { rootMargin: '-40% 0px -55% 0px' });

    sections.forEach(section => navObserver.observe(section));

    // --- 7. BACK TO TOP BUTTON ---
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 400) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        }, { passive: true });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // --- 8. 3D TILT EFFECT (nghiêng theo con trỏ chuột) ---
    // Chỉ chạy trên thiết bị có chuột thật (desktop), bỏ qua mobile/tablet cảm ứng
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const MAX_TILT = 8; // độ nghiêng tối đa (deg)
        const tiltTargets = document.querySelectorAll('.gallery-card, .service-card');

        tiltTargets.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left; // vị trí chuột trong card
                const y = e.clientY - rect.top;

                const percentX = (x / rect.width) - 0.5;  // -0.5 -> 0.5
                const percentY = (y / rect.height) - 0.5; // -0.5 -> 0.5

                const rotateY = percentX * MAX_TILT * 2;   // trái/phải
                const rotateX = percentY * -MAX_TILT * 2;  // trên/dưới

                card.style.transform =
                    `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform =
                    'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
            });
        });
    }

    // --- 9. LUXURY PRELOADER ---
    const preloader = document.getElementById('preloader');
    if (preloader) {
        const dismissPreloader = () => {
            preloader.classList.add('loaded');
            setTimeout(() => {
                if (preloader.parentNode) {
                    preloader.parentNode.removeChild(preloader);
                }
            }, 700);
        };
        // Dismiss quickly so user experience stays fast & fluid
        setTimeout(dismissPreloader, 450);
    }

    // --- 10. LIVE BOOKING SOCIAL PROOF TOAST ---
    const initLiveBookingToast = () => {
        const toast = document.getElementById('live-booking-toast');
        const toastMsg = document.getElementById('toast-message');
        const toastTime = document.getElementById('toast-time');
        const toastAvatar = document.getElementById('toast-avatar');
        const toastClose = document.getElementById('toast-close');
        if (!toast || !toastMsg) return;

        let defaultBookings = [
            { name: "Anh Tuấn", service: "Combo Cắt Gội VIP", serviceEn: "VIP Cut & Wash Combo", timeVi: "2 phút trước", timeEn: "2 mins ago", avatar: "T", bg: "bg-blue-600" },
            { name: "David M.", service: "Uốn Tóc Nam (Perm)", serviceEn: "Men's Perm", timeVi: "5 phút trước", timeEn: "5 mins ago", avatar: "D", bg: "bg-emerald-600" },
            { name: "Anh Minh", service: "Modern Undercut", serviceEn: "Modern Undercut", timeVi: "9 phút trước", timeEn: "9 mins ago", avatar: "M", bg: "bg-indigo-600" },
            { name: "Alex K.", service: "Taper Fade Sắc Nét", serviceEn: "Sharp Taper Fade", timeVi: "14 phút trước", timeEn: "14 mins ago", avatar: "A", bg: "bg-amber-600" },
            { name: "Hoàng Nam", service: "Nhuộm Tóc Thời Trang", serviceEn: "Fashion Hair Dye", timeVi: "19 phút trước", timeEn: "19 mins ago", avatar: "H", bg: "bg-purple-600" },
            { name: "Eric P.", service: "Cắt + Gội + Tạo Kiểu", serviceEn: "Cut + Wash + Style", timeVi: "27 phút trước", timeEn: "27 mins ago", avatar: "E", bg: "bg-cyan-600" }
        ];

        try {
            const saved = JSON.parse(localStorage.getItem('barber_recent_bookings') || '[]');
            if (Array.isArray(saved) && saved.length > 0) {
                defaultBookings = [...saved, ...defaultBookings];
            }
        } catch (e) {}

        let sampleBookings = defaultBookings;
        let currentIndex = 0;
        let isDismissed = false;
        let hideTimeout = null;

        const displayToastItem = (item) => {
            if (isDismissed || !item) return;
            const isEn = currentLang === 'en';
            if (toastAvatar) {
                toastAvatar.textContent = item.avatar || (item.name ? item.name.charAt(0) : 'T');
                toastAvatar.className = `flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white font-bold ${item.bg || 'bg-blue-600'} shadow-md ring-2 ring-blue-400/50`;
            }

            toastMsg.innerHTML = isEn
                ? `<strong>${item.name}</strong> just booked <span class="text-blue-600 font-bold">${item.serviceEn || item.service}</span>`
                : `<strong>${item.name}</strong> vừa đặt lịch <span class="text-blue-600 font-bold">${item.service}</span>`;
            if (toastTime) {
                toastTime.textContent = isEn ? (item.timeEn || "Just now") : (item.timeVi || "Vừa xong");
            }

            toast.classList.add('show');

            if (hideTimeout) clearTimeout(hideTimeout);
            hideTimeout = setTimeout(() => {
                toast.classList.remove('show');
            }, 5500);
        };

        const showToast = () => {
            const item = sampleBookings[currentIndex];
            displayToastItem(item);
            currentIndex = (currentIndex + 1) % sampleBookings.length;
        };

        window.addNewLiveBooking = (newBooking) => {
            isDismissed = false;
            sampleBookings.unshift(newBooking);
            currentIndex = 0;
            try {
                const saved = JSON.parse(localStorage.getItem('barber_recent_bookings') || '[]');
                saved.unshift(newBooking);
                localStorage.setItem('barber_recent_bookings', JSON.stringify(saved.slice(0, 5)));
            } catch (e) {}
            setTimeout(() => {
                displayToastItem(newBooking);
            }, 1000);
        };

        setTimeout(() => {
            showToast();
            setInterval(showToast, 14000);
        }, 2500);

        if (toastClose) {
            toastClose.addEventListener('click', () => {
                toast.classList.remove('show');
                isDismissed = true;
            });
        }
    };
    initLiveBookingToast();

    // --- 11. LIVE WEATHER & HAIRCUT MOTIVATION (HAYWARD, CA) ---
    const initWeatherWidget = () => {
        const LAT = 37.6601;
        const LON = -122.0798;
        const API_URL = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FLos_Angeles&forecast_days=7`;

        let weatherData = null;
        let weatherUnit = currentLang === 'vi' ? 'C' : 'F';
        let weatherUnitOverridden = false;
        let currentRecommendedService = 'VIP Cut & Wash Combo';

        const btnF = document.getElementById('weather-unit-f');
        const btnC = document.getElementById('weather-unit-c');

        const toDisplayTemp = (tempF) => {
            if (weatherUnit === 'C') return `${Math.round((tempF - 32) * (5 / 9))}°C`;
            return `${Math.round(tempF)}°F`;
        };

        const toDisplayWind = (mph) => {
            if (weatherUnit === 'C') return `${Math.round(mph * 1.60934)} km/h`;
            return `${Math.round(mph)} mph`;
        };

        const getWeatherMeta = (code) => {
            if (code === 0) {
                return { icon: 'fa-sun', color: 'text-amber-400', category: 'sunny', en: 'Clear Sky', vi: 'Trời nắng đẹp' };
            }
            if (code >= 1 && code <= 2) {
                return { icon: 'fa-cloud-sun', color: 'text-amber-300', category: 'mild', en: 'Partly Cloudy', vi: 'Nắng nhẹ, ít mây' };
            }
            if (code === 3) {
                return { icon: 'fa-cloud', color: 'text-slate-300', category: 'cloudy', en: 'Overcast', vi: 'Nhiều mây, dịu mát' };
            }
            if (code === 45 || code === 48) {
                return { icon: 'fa-smog', color: 'text-slate-300', category: 'cool', en: 'Foggy', vi: 'Sương mù nhẹ' };
            }
            if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
                return { icon: 'fa-cloud-rain', color: 'text-cyan-400', category: 'rainy', en: 'Rainy / Showers', vi: 'Có mưa nhẹ' };
            }
            if (code >= 71 && code <= 86) {
                return { icon: 'fa-snowflake', color: 'text-sky-300', category: 'cool', en: 'Chilly', vi: 'Trời rét' };
            }
            if (code >= 95) {
                return { icon: 'fa-cloud-bolt', color: 'text-yellow-400', category: 'rainy', en: 'Thunderstorm', vi: 'Có dông' };
            }
            return { icon: 'fa-cloud-sun', color: 'text-amber-300', category: 'mild', en: 'Pleasant', vi: 'Thời tiết dễ chịu' };
        };

        const getHaircutRecommendation = (tempF, code, windMph) => {
            const meta = getWeatherMeta(code);

            if (meta.category === 'rainy') {
                return {
                    serviceValue: 'VIP Cut & Wash Combo',
                    serviceLabel: { en: 'VIP Cut & Wash Combo ($40)', vi: 'Combo Cắt Gội VIP ($40)' },
                    pill: { en: 'Rainy day? Refresh with a warm wash & fresh cut', vi: 'Trời mưa? Ghé gội ấm & cắt tóc tút phong độ ngay' },
                    title: {
                        en: 'Rainy skies outside? Step inside 1997 Barber for a warm wash & sharp fade!',
                        vi: 'Ngoài trời có mưa? Ghé 1997 Barber tránh mưa, gội thư giãn & cắt gọn ngay!'
                    },
                    desc: {
                        en: 'High humidity makes messy hair harder to style. Keep it clean, structured, and effortless to maintain all week.',
                        vi: 'Độ ẩm cao dễ làm tóc xẹp và mất nếp. Một kiểu cắt gọn kết hợp gội ấm sẽ giúp bạn bảnh bao suốt cả tuần.'
                    }
                };
            }

            if (tempF >= 75 || meta.category === 'sunny') {
                return {
                    serviceValue: 'Adult Haircut',
                    serviceLabel: { en: 'Adult Haircut / Taper Fade ($20)', vi: 'Cắt tóc Fade / Undercut ($20)' },
                    pill: { en: 'Sunny out! Beat the heat with a crisp fade', vi: 'Trời nắng đẹp! Cắt gọn Fade cho mát mẻ & bảnh bao' },
                    title: {
                        en: 'Warm & bright today — stay cool and sharp with a clean Taper Fade or Undercut!',
                        vi: 'Trời nắng ấm — đã đến lúc tỉa gọn với Taper Fade hoặc Undercut cho thật thoáng mát!'
                    },
                    desc: {
                        en: 'Nothing beats stepping out into Hayward sunshine with a fresh hairline, light sides, and zero extra heat.',
                        vi: 'Không gì bằng bước ra phố dưới nắng đẹp với đường fade sắc nét, hai bên gọn gàng và cảm giác nhẹ đầu sảng khoái.'
                    }
                };
            }

            if (tempF < 59 || windMph >= 15 || meta.category === 'cool') {
                return {
                    serviceValue: "Men's Perm",
                    serviceLabel: { en: "Men's Perm ($30 - $60)", vi: 'Uốn Tóc Nam Giữ Nếp ($30 - $60)' },
                    pill: { en: 'Breezy & cool — lock in effortless volume & style', vi: 'Trời se lạnh & gió — uốn giữ phom, khỏi lo rối tóc' },
                    title: {
                        en: 'Cool & breezy outside — lock in effortless volume that stays neat in the wind!',
                        vi: 'Trời se lạnh có gió — chọn kiểu cắt tỉa giữ phom hoặc Uốn nam để tóc luôn vào nếp!'
                    },
                    desc: {
                        en: 'Bay Area breeze can flatten flat hair fast. A tailored cut or natural Men’s Perm keeps your texture looking sharp effortlessly.',
                        vi: 'Gió lạnh rất dễ làm tóc mất form. Uốn giữ nếp nhẹ hoặc tạo kiểu Side Part giúp bạn ra ngoài tự tin mà không cần chải chuốt lâu.'
                    }
                };
            }

            return {
                serviceValue: 'VIP Cut & Wash Combo',
                serviceLabel: { en: 'VIP Cut & Wash Combo ($40)', vi: 'Combo Cắt Gội VIP ($40)' },
                pill: { en: 'Ideal weather for a fresh haircut!', vi: 'Thời tiết quá đẹp để đi hớt tóc!' },
                title: {
                    en: 'Ideal Hayward weather — the perfect day to refresh your haircut & recharge!',
                    vi: 'Thời tiết mát mẻ lý tưởng — quá hợp để ghé tiệm tút lại diện mạo & thư giãn!'
                },
                desc: {
                    en: 'Mild, comfortable air makes getting to the studio a breeze. Treat yourself to our signature VIP Cut, relaxing wash, and styling.',
                    vi: 'Trời dịu mát rất dễ chịu để ra ngoài. Tự thưởng cho mình Combo Cắt Gội VIP: cắt chuẩn form, gội thư giãn và sấy tạo kiểu.'
                }
            };
        };

        const selectServiceAndScroll = (serviceValue, tabDateStr = null) => {
            if (tabDateStr) {
                const matchingTab = document.querySelector(`.date-tab[data-date-str="${tabDateStr}"]`);
                if (matchingTab) matchingTab.click();
            }
            if (serviceValue) {
                const matchingCard = document.querySelector(`.service-card[data-value="${serviceValue}"]`);
                if (matchingCard) matchingCard.click();
            }
            const bookingEl = document.getElementById('booking');
            if (bookingEl) {
                bookingEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        };

        const updateUnitButtons = () => {
            if (!btnF || !btnC) return;
            const activeCls = ['bg-blue-600', 'text-white'];
            const inactiveCls = ['text-slate-300', 'hover:text-white'];

            if (weatherUnit === 'F') {
                btnF.classList.add(...activeCls);
                btnF.classList.remove(...inactiveCls);
                btnC.classList.remove(...activeCls);
                btnC.classList.add(...inactiveCls);
            } else {
                btnC.classList.add(...activeCls);
                btnC.classList.remove(...inactiveCls);
                btnF.classList.remove(...activeCls);
                btnF.classList.add(...inactiveCls);
            }
        };

        const getFallbackWeather = () => {
            const now = getShopNow();
            const times = [];
            const codes = [1, 0, 2, 1, 0, 1, 2];
            const highs = [71, 73, 69, 72, 74, 70, 68];
            const lows = [55, 56, 54, 55, 57, 55, 53];
            const precips = [5, 0, 10, 5, 0, 10, 15];

            for (let i = 0; i < 7; i++) {
                const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
                times.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
            }
            return {
                current: {
                    temperature_2m: 71,
                    apparent_temperature: 70,
                    relative_humidity_2m: 58,
                    weather_code: 1,
                    wind_speed_10m: 8
                },
                daily: {
                    time: times,
                    weather_code: codes,
                    temperature_2m_max: highs,
                    temperature_2m_min: lows,
                    precipitation_probability_max: precips
                }
            };
        };

        syncWeatherUnitWithLang = (lang) => {
            if (!weatherUnitOverridden) {
                weatherUnit = lang === 'vi' ? 'C' : 'F';
            }
        };

        renderWeatherWidget = () => {
            if (!weatherData || !weatherData.current) return;
            updateUnitButtons();

            const cur = weatherData.current;
            const meta = getWeatherMeta(cur.weather_code);
            const rec = getHaircutRecommendation(cur.temperature_2m, cur.weather_code, cur.wind_speed_10m);
            currentRecommendedService = rec.serviceValue;

            const isEn = currentLang === 'en';
            const tempDisplay = toDisplayTemp(cur.temperature_2m);

            // Hero pill update
            const heroIcon = document.getElementById('hero-weather-icon');
            const heroText = document.getElementById('hero-weather-text');
            if (heroIcon) heroIcon.innerHTML = `<i class="fa-solid ${meta.icon} ${meta.color}"></i>`;
            if (heroText) {
                const viText = `Hayward ${tempDisplay} · ${rec.pill.vi}`;
                const enText = `Hayward ${tempDisplay} · ${rec.pill.en}`;
                heroText.setAttribute('data-vi', viText);
                heroText.setAttribute('data-en', enText);
                heroText.textContent = isEn ? enText : viText;
            }

            // Main weather card update
            const mainIcon = document.getElementById('weather-main-icon');
            const tempEl = document.getElementById('weather-temp');
            const condEl = document.getElementById('weather-condition');
            const feelsEl = document.getElementById('weather-feels');
            const humEl = document.getElementById('weather-humidity');
            const windEl = document.getElementById('weather-wind');
            const titleEl = document.getElementById('weather-grooming-title');
            const descEl = document.getElementById('weather-grooming-desc');
            const svcEl = document.getElementById('weather-suggested-service');

            if (mainIcon) mainIcon.innerHTML = `<i class="fa-solid ${meta.icon} ${meta.color}"></i>`;
            if (tempEl) tempEl.textContent = tempDisplay;
            if (condEl) condEl.textContent = isEn ? meta.en : meta.vi;
            if (feelsEl) feelsEl.textContent = toDisplayTemp(cur.apparent_temperature);
            if (humEl) humEl.textContent = `${Math.round(cur.relative_humidity_2m)}%`;
            if (windEl) windEl.textContent = toDisplayWind(cur.wind_speed_10m);
            if (titleEl) titleEl.textContent = isEn ? rec.title.en : rec.title.vi;
            if (descEl) descEl.textContent = isEn ? rec.desc.en : rec.desc.vi;
            if (svcEl) svcEl.textContent = isEn ? rec.serviceLabel.en : rec.serviceLabel.vi;

            // Forecast list
            const listEl = document.getElementById('weather-forecast-list');
            if (listEl && weatherData.daily && Array.isArray(weatherData.daily.time)) {
                listEl.innerHTML = '';
                const dayNamesEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                const dayNamesVi = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

                weatherData.daily.time.slice(0, 7).forEach((isoDate, idx) => {
                    const [y, m, d] = isoDate.split('-').map(Number);
                    const dateObj = new Date(y, m - 1, d);
                    const tabDateStr = `${pad(m)}/${pad(d)}/${y}`;
                    const open = isOpenDay(dateObj);
                    const dayCode = weatherData.daily.weather_code[idx] ?? 1;
                    const maxF = weatherData.daily.temperature_2m_max[idx] ?? 70;
                    const minF = weatherData.daily.temperature_2m_min[idx] ?? 55;
                    const rainProb = weatherData.daily.precipitation_probability_max[idx] ?? 0;
                    const dayMeta = getWeatherMeta(dayCode);

                    const dayLabel = idx === 0
                        ? (isEn ? 'Today' : 'Hôm nay')
                        : `${isEn ? dayNamesEn[dateObj.getDay()] : dayNamesVi[dateObj.getDay()]} ${pad(d)}/${pad(m)}`;

                    const row = document.createElement(open ? 'button' : 'div');
                    if (open) row.type = 'button';

                    row.className = open
                        ? 'w-full flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-3 text-left transition hover:bg-emerald-500/20 hover:border-emerald-400/60 cursor-pointer'
                        : 'w-full flex items-center justify-between gap-3 rounded-2xl border border-white/5 bg-white/5 px-4 py-2.5 text-left opacity-75';

                    const badgeHtml = open
                        ? `<span class="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">${isEn ? 'Open · Book' : 'Mở · Đặt'}</span>`
                        : `<span class="text-[10px] font-medium text-slate-400">${isEn ? 'Closed' : 'Nghỉ'}</span>`;

                    row.innerHTML = `
                        <div class="flex items-center gap-3 min-w-0">
                            <span class="w-8 text-center text-lg ${dayMeta.color}"><i class="fa-solid ${dayMeta.icon}"></i></span>
                            <div class="min-w-0">
                                <div class="flex items-center gap-2 flex-wrap">
                                    <span class="text-sm font-bold text-white">${dayLabel}</span>
                                    ${badgeHtml}
                                </div>
                                <p class="text-[11px] text-slate-400 truncate">${isEn ? dayMeta.en : dayMeta.vi}${rainProb > 15 ? ` · ${rainProb}% 💧` : ''}</p>
                            </div>
                        </div>
                        <div class="text-right shrink-0">
                            <span class="text-sm font-black text-white">${toDisplayTemp(maxF)}</span>
                            <span class="text-xs text-slate-400 ml-1">/ ${toDisplayTemp(minF)}</span>
                        </div>
                    `;

                    if (open) {
                        row.addEventListener('click', () => {
                            const prefillSvc = serviceSelect && !serviceSelect.value ? currentRecommendedService : null;
                            selectServiceAndScroll(prefillSvc, tabDateStr);
                        });
                    }

                    listEl.appendChild(row);
                });
            }
        };

        if (btnF) {
            btnF.addEventListener('click', () => {
                weatherUnit = 'F';
                weatherUnitOverridden = true;
                renderWeatherWidget();
            });
        }
        if (btnC) {
            btnC.addEventListener('click', () => {
                weatherUnit = 'C';
                weatherUnitOverridden = true;
                renderWeatherWidget();
            });
        }

        const bookCta = document.getElementById('weather-book-cta');
        if (bookCta) {
            bookCta.addEventListener('click', () => {
                selectServiceAndScroll(currentRecommendedService);
            });
        }

        const WEATHER_REFRESH_MS = 15 * 60 * 1000;
        let lastWeatherFetchAt = 0;

        // Load live weather from Open-Meteo (with graceful fallback)
        const loadWeather = () => {
            fetch(API_URL)
                .then(res => {
                    if (!res.ok) throw new Error(`Weather API error: ${res.status}`);
                    return res.json();
                })
                .then(data => {
                    weatherData = data;
                    lastWeatherFetchAt = Date.now();
                    renderWeatherWidget();
                })
                .catch(() => {
                    if (!weatherData) {
                        weatherData = getFallbackWeather();
                        renderWeatherWidget();
                    }
                });
        };

        loadWeather();

        setInterval(() => {
            if (document.visibilityState === 'visible') {
                loadWeather();
            }
        }, WEATHER_REFRESH_MS);

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible' && Date.now() - lastWeatherFetchAt >= WEATHER_REFRESH_MS) {
                loadWeather();
            }
        });
    };
    initWeatherWidget();
});