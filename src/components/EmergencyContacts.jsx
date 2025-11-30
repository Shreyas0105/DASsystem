const EmergencyContacts = ({ contacts }) => (
  <section className="card emergency-card">
    <h2>Emergency Contacts</h2>
    <div className="contact-list">
      {contacts.map((contact) => (
        <article key={contact.region} className="contact-item">
          <h3>{contact.region}</h3>
          <p className="muted-text">{contact.description}</p>
          <div className="contact-numbers">
            {contact.numbers.map((number) => (
              <a key={number} href={`tel:${number.replace(/[^0-9]/g, '')}`}>
                {number}
              </a>
            ))}
          </div>
        </article>
      ))}
    </div>
  </section>
);

export default EmergencyContacts;





