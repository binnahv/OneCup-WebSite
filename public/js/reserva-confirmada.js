/* Tela de reserva confirmada: mostra o código de acesso e os detalhes */
(() => {
    'use strict';

    const $ = (sel) => document.querySelector(sel);
    const reservation = OC.storage.getReservation();

    if (!reservation || !reservation.accessCode) {
        $('#semReserva').hidden = false;
        return;
    }

    $('#comReserva').hidden = false;

    // Código em "casinhas" (123 456)
    const code = reservation.accessCode;
    $('#codigo').innerHTML = [...code].map((d) => `<span>${Number(d)}</span>`).join('');

    $('#copiarCodigo').addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(code);
            OC.toast('Código copiado!', 'success');
        } catch {
            OC.toast(`Seu código: ${code}`);
        }
    });

    const rows = [
        ['bi-person', 'Nome', reservation.name],
        ['bi-calendar3', 'Dia', OC.formatDateLong(reservation.date)],
        ['bi-clock', 'Horário', reservation.time],
        ['bi-people', 'Pessoas', OC.plural(reservation.guests, 'pessoa', 'pessoas')],
        ['bi-telephone', 'Telefone', OC.formatPhone(reservation.phone)],
    ];
    if (reservation.email) rows.push(['bi-envelope', 'E-mail', reservation.email]);

    const dl = $('#detalhes');
    rows.forEach(([icon, label, value]) => {
        const row = document.createElement('div');
        row.innerHTML = `<dt><i class="bi ${icon}" aria-hidden="true"></i>${label}</dt><dd></dd>`;
        row.querySelector('dd').textContent = value;
        dl.appendChild(row);
    });
})();
