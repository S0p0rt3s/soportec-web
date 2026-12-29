document.addEventListener('DOMContentLoaded', function () {
    const mapContainer = document.getElementById('mapa-cobertura');
    if (!mapContainer || typeof L === 'undefined') return;

    const map = L.map('mapa-cobertura').setView([-12.075, -76.995], 11);

   L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

    // Marcador base SOportec (San Luis)
    L.circleMarker([-12.076, -76.994], {
        radius: 8,
        fillColor: '#f97316',
        color: '#0b172a',
        weight: 2,
        opacity: 1,
        fillOpacity: 1
    }).addTo(map).bindPopup('<b>SOportec — Base San Luis</b><br>Cobertura presencial en Lima Metropolitana.');

    // Radio de cobertura Lima Metropolitana
    const radioLima = L.circle([-12.085, -77.015], {
        color: '#f97316',
        fillColor: '#f97316',
        fillOpacity: 0.15,
        radius: 13000
    }).addTo(map);

    // Ciudades principales (visibles en pestaña Remoto Perú)
    const ciudades = [
        { nombre: 'Arequipa', coords: [-16.409, -71.537] },
        { nombre: 'Trujillo', coords: [-8.111, -79.028] },
        { nombre: 'Chiclayo', coords: [-6.771, -79.840] },
        { nombre: 'Piura', coords: [-5.194, -80.632] },
        { nombre: 'Cusco', coords: [-13.531, -71.967] },
        { nombre: 'Iquitos', coords: [-3.749, -73.253] },
        { nombre: 'Huancayo', coords: [-12.065, -75.204] },
        { nombre: 'Tacna', coords: [-18.014, -70.253] }
    ];

    const grupoPeru = L.layerGroup(
        ciudades.map(c => L.circleMarker(c.coords, {
            radius: 6,
            fillColor: '#0b172a',
            color: '#f97316',
            weight: 2,
            fillOpacity: 0.9
        }).bindPopup('<b>' + c.nombre + '</b><br>Soporte remoto inmediato.'))
    );

    window.cambiarModoZona = function (modo) {
        const tabLima = document.getElementById('tab-lima');
        const tabPeru = document.getElementById('tab-peru');
        const panelLima = document.getElementById('panel-lima');
        const panelPeru = document.getElementById('panel-peru');
        const btnWa = document.getElementById('btn-wa-cobertura');

        if (modo === 'lima') {
            tabLima.classList.add('active-zone-tab');
            tabPeru.classList.remove('active-zone-tab');
            panelLima.classList.remove('d-none');
            panelPeru.classList.add('d-none');
            map.removeLayer(grupoPeru);
            radioLima.addTo(map);
            map.flyTo([-12.075, -76.995], 11, { duration: 1 });
            btnWa.href = 'https://wa.me/51974985007?text=Hola%20SOportec,%20necesito%20una%20visita%20t%C3%A9cnica%20presencial%20en%20Lima.';
            btnWa.innerHTML = '<i class="fa fa-whatsapp mr-2"></i> Solicitar atención en Lima';
        } else {
            tabPeru.classList.add('active-zone-tab');
            tabLima.classList.remove('active-zone-tab');
            panelPeru.classList.remove('d-none');
            panelLima.classList.add('d-none');
            map.removeLayer(radioLima);
            grupoPeru.addTo(map);
            map.flyTo([-9.19, -75.015], 5, { duration: 1 });
            btnWa.href = 'https://wa.me/51974985007?text=Hola%20SOportec,%20necesito%20soporte%20remoto%20desde%20provincia.';
            btnWa.innerHTML = '<i class="fa fa-whatsapp mr-2"></i> Solicitar soporte remoto';
        }
    };
});