const BASE_URL = 'http://adyevaha.beget.tech';

export default function Location() {
    return (
        <main>
            <h1 className="page-title">Где нас найти?</h1>

            <div className="location-grid">
                <div className="contact-box">
                    <h3 style={{ marginBottom: '20px', color: 'var(--primary)' }}>Контактные данные</h3>
                    <p><strong>Адрес:</strong> Удмуртская Республика, Завьяловский район, муниципальное образование Пироговское ост. «Козлово» 790 м</p>
                    <p><strong>Телефон:</strong> <a href="tel:+79225125000">+7 (922) 512-50-00</a></p>
                    <p><strong>Email:</strong> <a href="mailto:glempingatmosfera@gmail.com">email:glempingatmosfera@gmail.com</a></p>
                    <p><strong>Режим работы ресепшн:</strong> Ежедневно с 09:00 до 22:00</p>
                </div>

                <div className="map-placeholder">
                    <img
                        src={`${BASE_URL}/img/sphere-2/locate.png`}
                        alt="Карта расположения глэмпинга"
                        style={{
                            maxWidth: '1200px',
                            width: '100%',
                        }}
                    />
                </div>
            </div>
        </main>
    );
}