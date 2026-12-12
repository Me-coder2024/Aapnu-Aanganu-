export const metadata = { title: "Privacy | Aapnu Aanganu" };
export default function Privacy() {
  return (
    <main id="main-content" className="wrap content-page max-w-3xl">
      <div className="page-heading">
        <h1>Your privacy.</h1>
      </div>
      <h2 className="text-3xl">Bookings and enquiries</h2>
      <p>
        We use the name, phone number, email and event details you provide to
        respond to your request and arrange your visit. Submitting saves your
        request before opening WhatsApp. Sending the WhatsApp message is your
        choice, and WhatsApp’s privacy policy applies when you open it.
      </p>
      <h2 className="text-3xl">Optional website analytics</h2>
      <p>
        With your permission, we use first-party identifiers to measure page
        visits, section views, and booking activity. We store a salted hash of
        your IP address, never the raw IP. Approximate location and device
        information may be included. We do not put your form answers into
        analytics events. Declining analytics does not affect bookings.
      </p>
      <p>
        Analytics visitor identifiers expire after one year and sessions roll
        over after 30 minutes of inactivity. You can change your preference
        using the privacy controls shown on this page.
      </p>
      <h2 className="text-3xl">Questions or deletion requests</h2>
      <p>
        Call <a href="tel:+918238070191">+91 8238070191</a> to ask about your
        information, request correction or deletion, or discuss a booking.
      </p>
    </main>
  );
}
