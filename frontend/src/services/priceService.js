// Utility to fetch live BTC price from Binance
export async function fetchLiveBTCPrice() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const resp = await fetch('https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT', {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
        }
      });
      
      clearTimeout(timeoutId);
      
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      
      if (!data || !data.price) throw new Error('Invalid price data');
      
      const price = parseFloat(data.price);
      if (isNaN(price) || price <= 0) throw new Error('Invalid price value');
      
      return price;
    } catch (e) {
      console.warn('Failed to fetch BTC price:', e.message);
      // fallback: return null or last known price
      return null;
    }
  }
  