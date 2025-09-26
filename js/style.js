let isModalOpen = false;
let isScrolling = false;
let isAnimating = false;
let currentSection = 0;
let isDesktop = window.innerWidth > 1024; 

const sections = [
    '#intro',
    '#about',
    '#skill',
    '#project1',
    '#project2',
    '#project3',
    '#project4',
    '#contact'
];

// ========== 장치 체크 ==========
function checkDevice() {
    const newIsDesktop = window.innerWidth > 1024;
    if (newIsDesktop !== isDesktop) {
        isDesktop = newIsDesktop;
        if (isDesktop) {
            setFullHeight();
            $('html, body').scrollTop($(sections[currentSection]).offset().top);
        } else {
            $('section, .i-contain').css("height", "auto");
        }
    }
}

// ========== 모달 함수 ==========
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        isModalOpen = true;
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
        isModalOpen = false;
    }
}

document.addEventListener('click', e => {
    if (e.target.classList.contains('m-overlay')) closeModal(e.target.id);
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        const activeModal = document.querySelector('.m-overlay.active');
        if (activeModal) closeModal(activeModal.id);
    }
});

// ========== jQuery 시작 ==========
$(document).ready(function () {

    function setFullHeight() {
        if (!isDesktop) return;
        const winH = window.innerHeight;
        const targets = ['#about', '#skill', '#project1', '#project2', '#project3', '#project4'];
        targets.forEach(sel => $(sel).css("height", winH + "px"));
        $('.i-contain').css("height", winH + "px");
    }

    $(window).on("resize orientationchange", () => {
        checkDevice();
        if (isDesktop) setFullHeight();
        recreateParticles();
    });

    checkDevice();
    if (isDesktop) {
        setFullHeight();
        $('html, body').scrollTop(0);
    }

    // ========== 내비게이션 ==========
    function updateActiveNav(index) {
        $('.fixed-gnb li a, .m-menu-item a').removeClass('active');
        if (index >= 3 && index <= 6) {
            $('.fixed-gnb li a[href="#project1"], .m-menu-item a[href="#project1"]').addClass('active');
        } else if (index === 7) {
            $('.fixed-gnb li a[href="#contact"], .m-menu-item a[href="#contact"]').addClass('active');
        } else {
            $('.fixed-gnb li a').eq(index).addClass('active');
            $('.m-menu-item a[href="' + sections[index] + '"]').addClass('active');
        }
    }

    function updateHeaderVisibility(index) {
        const $hwrap = $('.h-wrap');
        (index === 0 || index === 7) ? $hwrap.fadeIn(300) : $hwrap.fadeOut(300);
    }

    function detectCurrentSection() {
        if (isAnimating) return;
        const scrollTop = $(window).scrollTop();
        const windowHeight = $(window).height();
        sections.forEach((section, i) => {
            const $sec = $(section);
            if (!$sec.length) return;
            const top = $sec.offset().top;
            const height = $sec.outerHeight();
            if (scrollTop >= top - windowHeight / 3 && scrollTop < top + height - windowHeight / 3) {
                if (currentSection !== i) {
                    currentSection = i;
                    updateActiveNav(i);
                    updateHeaderVisibility(i);
                }
            }
        });
    }

    // ========== 클릭 이동 ==========
    $(".fixed-gnb li a").on("click", function (e) {
        e.preventDefault();
        if (isAnimating && isDesktop) return;

        const parentId = $(this).parent().attr('id');
        if (parentId === 'top') {
            currentSection = 0;
            if (isDesktop) { isScrolling = isAnimating = true; }
            $('html, body').animate({ scrollTop: 0 }, isDesktop ? 500 : 800, () => {
                updateActiveNav(0);
                updateHeaderVisibility(0);
                if (isDesktop) { isScrolling = isAnimating = false; }
            });
            return;
        }

        if (!this.hash) return;
        const hash = this.hash;
        const secIndex = sections.indexOf(hash);
        if (secIndex === -1) return;
        currentSection = secIndex;
        if (isDesktop) isAnimating = true;

        $('html, body').animate({ scrollTop: $(hash).offset().top }, isDesktop ? 500 : 800, () => {
            updateActiveNav(secIndex);
            updateHeaderVisibility(secIndex);
            if (isDesktop) isAnimating = false;
        });
    });

    $(window).on('scroll', () => { if (!isAnimating || !isDesktop) detectCurrentSection(); });

    // ========== 마우스 휠 이동 ==========
    $(window).on('wheel', e => {
        if (isModalOpen || !isDesktop) return;
        if (!isScrolling && !isAnimating) {
            e.preventDefault();
            isScrolling = isAnimating = true;
            currentSection += (e.originalEvent.deltaY > 0) ? 1 : (currentSection > 0 ? -1 : 0);
            currentSection = Math.min(currentSection, sections.length - 1);

            $('html, body').animate({ scrollTop: $(sections[currentSection]).offset().top }, 600, () => {
                updateActiveNav(currentSection);
                updateHeaderVisibility(currentSection);
                isScrolling = isAnimating = false;
            });
        }
    });

    // ========== 키보드 이동 ==========
    $(document).on('keydown', e => {
        if (isAnimating && isDesktop || isModalOpen || !isDesktop) return;
        let targetIndex = currentSection;

        switch (e.key) {
            case 'ArrowDown':
            case 'PageDown': targetIndex = Math.min(currentSection + 1, sections.length - 1); break;
            case 'ArrowUp':
            case 'PageUp': targetIndex = Math.max(currentSection - 1, 0); break;
            case 'Home': targetIndex = 0; break;
            case 'End': targetIndex = sections.length - 1; break;
            default: return;
        }

        e.preventDefault();
        isAnimating = true;
        currentSection = targetIndex;
        $('html, body').animate({ scrollTop: $(sections[currentSection]).offset().top }, 600, () => {
            updateActiveNav(currentSection);
            updateHeaderVisibility(currentSection);
            isAnimating = false;
        });
    });

    // ========== 파티클 ==========
    function createParticles() {
        const containers = [document.querySelector('.i-contain'), document.querySelector('#contact')];
        containers.forEach(container => {
            if (!container) return;
            let count = window.innerWidth <= 720 ? 50 : window.innerWidth <= 1024 ? 100 : 150;
            for (let i = 0; i < count; i++) {
                const particle = document.createElement('div');
                particle.className = container.id === 'contact' ? 'contact-particle' : 'particle';
                const size = Math.random() * 4 + 2;
                particle.style.cssText = `
                    width: ${size}px; height: ${size}px;
                    left: ${Math.random() * 100}%;
                    top: ${Math.random() * 100}%;
                    animation-delay: ${Math.random() * 8}s;
                    animation-duration: ${Math.random() * 4 + 6}s;
                `;
                container.appendChild(particle);
            }
        });
    }

    function recreateParticles() {
        document.querySelectorAll('.particle, .contact-particle').forEach(el => el.remove());
        createParticles();
    }

    // ========== 스킬 애니메이션 ==========
    function startSkillAnimation() {
        $('.s-item').each(function (i) {
            const $bar = $(this).find('.s-bar-fill');
            const $percentage = $(this).find('.s-per');
            const target = parseInt($bar.data('width'), 10);
            $bar.css("width", "0%");
            $percentage.text("0%");
            $({ progress: 0 }).delay(i * 150).animate({ progress: target }, {
                duration: 1500, easing: "swing",
                step(now) { $bar.css("width", now + "%"); $percentage.text(Math.round(now) + "%"); },
                complete() { $bar.css("width", target + "%"); $percentage.text(target + "%"); }
            });
        });
    }

    const skillObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                startSkillAnimation();
                skillObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    const skillSection = document.querySelector('#skill');
    if (skillSection) skillObserver.observe(skillSection);

    // ========== 모바일 메뉴 ==========
    const mGnbWrap = document.querySelector('.m-gnb-wrap');
    const openBtn = document.querySelector('.m-gnb button.open');
    const menuList = document.querySelector('.m-menu-list');
    const menuItems = document.querySelectorAll('.m-menu-item a');
    const mobileTopBtn = document.querySelector('.m-gnb a.talk');

    if (openBtn && menuList && mGnbWrap) {
        openBtn.addEventListener('click', () => {
            const open = openBtn.classList.toggle('on');
            openBtn.setAttribute('aria-expanded', open);
            menuList.classList.toggle('active', open);
            mGnbWrap.classList.toggle('menu-open', open);
            document.body.style.overflow = open ? 'hidden' : '';
        });
    }

    if (mGnbWrap) {
        mGnbWrap.addEventListener('click', e => {
            if (e.target === mGnbWrap && mGnbWrap.classList.contains('menu-open')) {
                openBtn.classList.remove('on'); openBtn.setAttribute('aria-expanded', 'false');
                menuList.classList.remove('active'); mGnbWrap.classList.remove('menu-open');
                document.body.style.overflow = '';
            }
        });
    }

    menuItems.forEach(item => {
        item.addEventListener('click', e => {
            e.preventDefault();
            const target = item.getAttribute('href');
            const secIndex = sections.indexOf(target);
            if (secIndex !== -1) {
                currentSection = secIndex;
                $('html, body').animate({ scrollTop: $(target).offset().top }, isDesktop ? 600 : 800, () => {
                    updateActiveNav(secIndex); updateHeaderVisibility(secIndex);
                    if (isDesktop) isAnimating = false;
                });
            }
            openBtn.classList.remove('on'); openBtn.setAttribute('aria-expanded', 'false');
            menuList.classList.remove('active'); mGnbWrap.classList.remove('menu-open');
            document.body.style.overflow = '';
        });
    });

    if (mobileTopBtn) {
        mobileTopBtn.addEventListener('click', e => {
            e.preventDefault(); currentSection = 0;
            $('html, body').animate({ scrollTop: 0 }, isDesktop ? 600 : 800, () => {
                updateActiveNav(0); updateHeaderVisibility(0);
                if (isDesktop) isAnimating = false;
            });
        });
    }

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && menuList && menuList.classList.contains('active')) {
            openBtn.classList.remove('on'); openBtn.setAttribute('aria-expanded', 'false');
            menuList.classList.remove('active'); mGnbWrap.classList.remove('menu-open');
            document.body.style.overflow = '';
        }
    });

    // ========== AOS 초기화 ==========
    if (typeof AOS !== 'undefined') AOS.init({ duration: 1100, once: false });

    // ========== 초기 실행 ==========
    updateActiveNav(0);
    updateHeaderVisibility(0);
    createParticles();

}); // jQuery end
