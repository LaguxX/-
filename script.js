const tables = [2, 2, 4, 4, 6];
const times = ['12:00', '14:00', '16:00', '18:00', '20:00'];
const occasions = ['Обычное посещение', 'День рождения', 'Семейный ужин', 'Другое мероприятие'];
const form = document.getElementById('booking-form');
const date = document.getElementById('date');
const time = document.getElementById('time');
const guests = document.getElementById('guests');
const occasion = document.getElementById('occasion');
const message = document.getElementById('message');
const storageKey = 'restaurant-bookings-v21-birthday';
let bookings = [];

function load() {
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
        bookings = Array.isArray(saved) ? saved.filter(b => b && Number.isInteger(b.table) && b.table >= 1 && b.table <= 5 && typeof b.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.date) && times.includes(b.time) && Number.isInteger(b.guests) && b.guests >= 1 && b.guests <= tables[b.table - 1] && occasions.includes(b.occasion)) : [];
        return true;
    } catch {
        message.textContent = 'Хранилище браузера недоступно.';
        return false;
    }
}

function save(next) {
    try {
        localStorage.setItem(storageKey, JSON.stringify(next));
        bookings = next;
        return true;
    } catch {
        message.textContent = 'Не удалось сохранить бронь в браузере.';
        return false;
    }
}

function today() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
}
date.min = date.value = today();

function occupied(number) {
    return bookings.some(b => b.table === number && b.date === date.value && b.time === time.value);
}

function render() {
    document.getElementById('tables').innerHTML = tables.map((capacity, i) =>
        `<tr><td>${i+1}</td><td>${capacity}</td><td><span class="status ${occupied(i+1) ? 'busy' : 'free'}">${occupied(i+1) ? 'Занят' : 'Свободен'}</span></td></tr>`).join('');
    const list = document.getElementById('bookings');
    list.replaceChildren();
    if (!bookings.length) list.textContent = 'Пока нет бронирований.';
    bookings.forEach(b => {
        const row = document.createElement('div');
        row.className = 'booking';
        const title = document.createElement('b');
        title.textContent = `Столик №${b.table}`;
        const details = document.createElement('p');
        details.textContent = `${b.date}, ${b.time} — гостей: ${b.guests}`;
        const reason = document.createElement('p');
        reason.textContent = `Повод: ${b.occasion}`;
        const cancel = document.createElement('button');
        cancel.type = 'button';
        cancel.className = 'cancel';
        cancel.textContent = 'Отменить';
        cancel.onclick = () => {
            if (!load()) return;
            const next = bookings.filter(x => !(x.date === b.date && x.time === b.time && x.table === b.table));
            if (save(next)) {
                message.textContent = 'Бронирование отменено.';
                render();
            }
        };
        row.append(title, details, reason, cancel);
        list.append(row);
    });
}

form.addEventListener('submit', event => {
    event.preventDefault();
    const count = Number(guests.value);
    const start = new Date(`${date.value}T${time.value}:00`);
    if (!Number.isFinite(start.getTime()) || start <= new Date() || !times.includes(time.value) ||
        !Number.isInteger(count) || count < 1 || count > 6 || !occasions.includes(occasion.value)) {
        message.textContent = 'Введите корректные данные. Дата и время должны быть в будущем.';
        return;
    }
    if (!load()) return;
    const index = tables.findIndex((capacity, i) => capacity >= count && !occupied(i+1));
    if (index === -1) {
        message.textContent = 'Нет свободных столиков на выбранное время.';
        render();
        return;
    }
    const booking = {table: index+1, date: date.value, time: time.value, guests: count, occasion: occasion.value};
    if (!save([...bookings, booking])) return;
    message.textContent = `Столик №${booking.table} забронирован. Повод: ${booking.occasion}.`;
    if (booking.occasion === 'День рождения') message.textContent += ' Поздравляем с праздником!';
    render();
});
date.addEventListener('change', render);
time.addEventListener('change', render);
window.addEventListener('storage', event => { if (event.key === storageKey) { load(); render(); } });
load();
render();
