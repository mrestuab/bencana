document.addEventListener('DOMContentLoaded', () => {
    // Inisialisasi Peta Leaflet (Sama seperti sebelumnya)
    const map = L.map('map').setView([4.0, 98.0], 7); // Fokus di sekitar Aceh & Sumut
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Ikon Kustom untuk Bencana (Sama seperti sebelumnya)
    const gempaIcon = L.divIcon({
        className: 'custom-div-icon',
        html: '<div style="background-color:var(--primary-color); width:20px; height:20px; border-radius:50%; border:2px solid white; box-shadow: 0 0 5px rgba(0,0,0,0.5);"></div>',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        popupAnchor: [0, -12]
    });

    const nonGempaIcon = L.divIcon({
        className: 'custom-div-icon',
        html: '<div style="background-color:#ffc107; width:20px; height:20px; border-radius:50%; border:2px solid white; box-shadow: 0 0 5px rgba(0,0,0,0.5);"></div>',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        popupAnchor: [0, -12]
    });

    const disasterListElement = document.getElementById('disaster-list');

    // --- TAUTAN DONASI UTAMA YANG DIPERBARUI ---
    const MAIN_DONATION_LINK = 'https://kitabisa.com/campaign/setarapedulisumatera?utm_source=socialsharing_donor_web_undefined&utm_medium=share_campaign_copas&utm_campaign=share_detail_campaign';

    // --- Data Bencana (Placeholder untuk Banjir Aceh & Sumatera) ---
    let otherDisasters = [
        // Bencana Banjir di Aceh
        {
            id: 'banjir-aceh-besar',
            type: 'Banjir',
            lokasi: 'Aceh Besar, Krueng Raya',
            lat: 5.5685,
            lng: 95.5312,
            tanggal: '2023-12-16 10:00 WIB',
            magnitudo: null,
            korban_jiwa: 0,
            korban_luka: 3,
            rumah_rusak: 150,
            keterangan: 'Banjir merendam ratusan rumah, warga mengungsi ke tempat yang lebih tinggi.',
            link_donasi: MAIN_DONATION_LINK
        },
        {
            id: 'banjir-aceh-tamiang',
            type: 'Banjir',
            lokasi: 'Aceh Tamiang, Karang Baru',
            lat: 4.2500,
            lng: 98.0500,
            tanggal: '2023-12-15 22:30 WIB',
            magnitudo: null,
            korban_jiwa: 2,
            korban_luka: 8,
            rumah_rusak: 350,
            keterangan: 'Luapan sungai menyebabkan ribuan warga terdampak dan putusnya akses jalan utama.',
            link_donasi: MAIN_DONATION_LINK
        },
        // Bencana Banjir di Sumatera Utara
        {
            id: 'banjir-sumut-deli',
            type: 'Banjir',
            lokasi: 'Sumatera Utara, Deli Serdang',
            lat: 3.5186,
            lng: 98.6702,
            tanggal: '2023-12-15 08:00 WIB',
            magnitudo: null,
            korban_jiwa: 0,
            korban_luka: 5,
            rumah_rusak: 200,
            keterangan: 'Banjir kiriman dari hulu sungai, air mencapai ketinggian 1-2 meter di beberapa desa.',
            link_donasi: MAIN_DONATION_LINK
        },
        // Contoh Bencana Lain (Tetap disisakan untuk variasi)
        {
            id: 'longsor-sumbar',
            type: 'Tanah Longsor',
            lokasi: 'Sumatera Barat, Agam',
            lat: -0.1983,
            lng: 100.3235,
            tanggal: '2023-12-14 14:30 WIB',
            magnitudo: null,
            korban_jiwa: 3,
            korban_luka: 5,
            rumah_rusak: 15,
            keterangan: 'Longsor menimpa beberapa rumah warga di daerah perbukitan.',
            link_donasi: MAIN_DONATION_LINK
        }
    ];

    // --- Fetch Data Gempa dari BMKG (Sama seperti sebelumnya) ---
    const BMKG_GEMPA_API = 'https://corsproxy.io/?' + encodeURIComponent('https://data.bmkg.go.id/DataMKG/TEWS/gempadirasakan.json');

    async function fetchGempaData() {
        try {
            const response = await fetch(BMKG_GEMPA_API);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            return data.Infogempa.gempa;
        } catch (error) {
            console.error('Gagal mengambil data gempa dari BMKG:', error);
            return [];
        }
    }

    // --- Fungsi untuk Memuat dan Menampilkan Data Bencana ---
    async function loadDisasterData() {
        const gempaList = await fetchGempaData();
        let allDisasters = [];

        // Gabungkan data gempa dari BMKG
        gempaList.forEach(g => {
            const lat = parseFloat(g.Lintang.replace(',', '.'));
            const lng = parseFloat(g.Bujur.replace(',', '.'));
            if (!isNaN(lat) && !isNaN(lng)) { // Validasi koordinat
                allDisasters.push({
                    id: `gempa-${g.Tanggal}-${g.Jam}`,
                    type: 'Gempa Bumi',
                    lokasi: g.Wilayah,
                    lat: lat,
                    lng: lng,
                    magnitudo: g.Magnitude,
                    kedalaman: g.Kedalaman,
                    tanggal: `${g.Tanggal} ${g.Jam}`,
                    potensi: g.Potensi,
                    dirasakan: g.Dirasakan,
                    korban_jiwa: 0,
                    korban_luka: 0,
                    rumah_rusak: 0,
                    link_donasi: MAIN_DONATION_LINK
                });
            }
        });

        allDisasters = allDisasters.concat(otherDisasters);
        // Sortir berdasarkan tanggal terbaru
        allDisasters.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

        let totalKorbanJiwa = 0;
        let totalKorbanLuka = 0;
        let totalRumahRusak = 0;

        disasterListElement.innerHTML = ''; // Kosongkan daftar

        allDisasters.forEach(bencana => {
            // Hitung total dampak dari semua bencana non-gempa yang dimasukkan
            totalKorbanJiwa += bencana.korban_jiwa || 0;
            totalKorbanLuka += bencana.korban_luka || 0;
            totalRumahRusak += bencana.rumah_rusak || 0;

            // Konten Pop-up Marker
            const popupContent = `
                <h4>🚨 ${bencana.type}: ${bencana.lokasi}</h4>
                <p><strong>Tanggal:</strong> ${bencana.tanggal}</p>
                ${bencana.magnitudo ? `<p><strong>Magnitudo:</strong> M ${bencana.magnitudo} ${bencana.kedalaman ? `(${bencana.kedalaman})` : ''}</p>` : ''}
                ${bencana.potensi ? `<p><strong>Potensi:</strong> ${bencana.potensi}</p>` : ''}
                ${bencana.dirasakan ? `<p><strong>Dirasakan:</strong> ${bencana.dirasakan}</p>` : ''}
                ${(bencana.korban_jiwa > 0 || bencana.korban_luka > 0 || bencana.rumah_rusak > 0) ? `
                    <p style="color: red; font-weight: bold;">Dampak: Jiwa: ${bencana.korban_jiwa}, Luka: ${bencana.korban_luka}, Rusak: ${bencana.rumah_rusak}</p>
                ` : ''}
                ${bencana.keterangan ? `<p><strong>Keterangan:</strong> ${bencana.keterangan}</p>` : ''}
                <a href="${bencana.link_donasi}" target="_blank" class="btn btn-primary btn-sm" style="margin-top: 10px;">
                    <i class="fas fa-hand-holding-heart"></i> Donasi
                </a>
            `;

            const icon = bencana.type === 'Gempa Bumi' ? gempaIcon : nonGempaIcon;
            L.marker([bencana.lat, bencana.lng], { icon: icon }).addTo(map)
                .bindPopup(popupContent);

            // Tambahkan ke daftar bencana
            const listItem = document.createElement('li');
            listItem.innerHTML = `
                <i class="disaster-icon fas ${bencana.type === 'Gempa Bumi' ? 'fa-earth-americas' : 'fa-house-tsunami'}"></i>
                <div class="disaster-details">
                    <strong>${bencana.type}: ${bencana.lokasi}</strong>
                    <span>${bencana.tanggal}</span>
                    ${bencana.magnitudo ? `<span>M ${bencana.magnitudo}</span>` : ''}
                    ${(bencana.korban_jiwa > 0 || bencana.korban_luka > 0) ? `<span>Dampak: ${bencana.korban_jiwa} Jiwa, ${bencana.korban_luka} Luka</span>` : ''}
                </div>
            `;
            disasterListElement.appendChild(listItem);
        });

        // Update Global Stats
        document.getElementById('korban-jiwa').textContent = totalKorbanJiwa.toLocaleString('id-ID');
        document.getElementById('korban-luka').textContent = totalKorbanLuka.toLocaleString('id-ID');
        document.getElementById('rumah-rusak').textContent = totalRumahRusak.toLocaleString('id-ID');
        document.getElementById('donasi-button').href = MAIN_DONATION_LINK;
    }

    loadDisasterData();


    // --- YouTube Carousel (Vanilla JS) ---
    const youtubeVideos = [
        { id: 'STPqkiss_w0', title: 'Live Update Bencana (Link 1)' },
        { id: 'o8urel9p8MQ', title: 'Live Update Bencana (Link 2)' },
        { id: '92TcafDkh24', title: 'Live Update Bencana (Link 3)' }
    ];

    const carousel = document.getElementById('youtube-carousel');
    const prevButton = document.getElementById('carousel-prev');
    const nextButton = document.getElementById('carousel-next');
    let currentIndex = 0;

    function renderCarousel() {
        carousel.innerHTML = '';
        youtubeVideos.forEach(video => {
            const slide = document.createElement('div');
            slide.classList.add('carousel-slide');
            slide.innerHTML = `
                <iframe 
                    src="https://www.youtube.com/embed/${video.id}?autoplay=0&controls=1&showinfo=0&rel=0" 
                    title="${video.title}" 
                    frameborder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowfullscreen>
                </iframe>
            `;
            carousel.appendChild(slide);
        });
        updateCarouselPosition();
    }

    function updateCarouselPosition() {
        carousel.style.transform = `translateX(-${currentIndex * 100}%)`;
    }

    prevButton.addEventListener('click', () => {
        currentIndex = (currentIndex > 0) ? currentIndex - 1 : youtubeVideos.length - 1;
        updateCarouselPosition();
    });

    nextButton.addEventListener('click', () => {
        currentIndex = (currentIndex < youtubeVideos.length - 1) ? currentIndex + 1 : 0;
        updateCarouselPosition();
    });

    renderCarousel();
});