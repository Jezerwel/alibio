# The Direct channel takes Booking requests, not payments

On the **Direct channel** a **Guest** sends a **Booking request**, and **Staff** accept or decline it. Once they accept, Staff send payment instructions (GCash or bank transfer) themselves. The site takes no money. We chose this over instant booking with online payment (PayMongo, Xendit) because it needs no merchant account, no refund or chargeback handling, and no cancellation engine, and because a person checking each request also catches any calendar collision (see ADR-0003). Online payment can be added later on top of the request flow.

This replaces product principle 1, "Airbnb closes the sale": the site now offers three **Channels**, and on the Direct channel a person confirms every stay.
