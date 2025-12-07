export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { origin, month } = req.body;

  const clientId = process.env.AMADEUS_CLIENT_ID;
  const clientSecret = process.env.AMADEUS_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return res.status(500).json({ error: "Missing Amadeus API keys" });
  }

  try {
    const tokenRes = await fetch("https://test.api.amadeus.com/v1/security/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: clientId,
        client_secret: clientSecret
      })
    });

    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;

    const url = `https://test.api.amadeus.com/v1/shopping/flight-destinations?origin=${origin}&departureDate=${month}`;

    const realRes = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    const data = await realRes.json();

    const results = (data.data || []).map(dest => ({
      city: dest.destination,
      price: dest.price.total,
      dateFrom: dest.departureDate,
      dateTo: dest.returnDate
    }));

    return res.status(200).json({ results });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "API error" });
  }
}