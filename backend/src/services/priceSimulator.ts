export class PriceSimulator {
  private prices: Map<string, number> = new Map();
  private interval: NodeJS.Timeout | null = null;

  constructor() {
    this.prices.set('BTC-USD', 50000);
    this.prices.set('ETH-USD', 3000);
    this.prices.set('USDT-USD', 1);
  }

  startSimulation(intervalMs: number = 5000) {
    // No iniciar en modo test
    if (process.env.NODE_ENV === 'test') {
      console.log('🧪 Modo test: simulador de precios desactivado');
      return;
    }

    if (this.interval) {
      this.stopSimulation();
    }
    
    this.interval = setInterval(() => {
      this.simulatePriceChanges();
    }, intervalMs);
    
    console.log(`💰 Simulador de precios iniciado (actualización cada ${intervalMs}ms)`);
  }

  stopSimulation() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
      console.log('💰 Simulador de precios detenido');
    }
  }

  private simulatePriceChanges() {
    this.prices.forEach((price, symbol) => {
      if (symbol !== 'USDT-USD') {
        const change = (Math.random() - 0.5) * 0.04;
        const newPrice = price * (1 + change);
        this.prices.set(symbol, Number(newPrice.toFixed(2)));
      }
    });
  }

  getPrice(symbol: string): number {
    return this.prices.get(symbol) || 0;
  }

  getAllPrices(): Record<string, number> {
    return Object.fromEntries(this.prices);
  }
}

export const priceSimulator = new PriceSimulator();