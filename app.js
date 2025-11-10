// Utility logger to UI and console
const logBox = document.getElementById("log");
const log = (...args) => {
  console.log(...args);
  logBox.textContent += args.map(String).join(" ") + "\n";
  logBox.scrollTop = logBox.scrollHeight;
};

/* =========================================================
   1) SINGLETON — AppConfig
   ========================================================= */
class AppConfig {
  constructor() {
    if (AppConfig.#instance) return AppConfig.#instance;
    this.currency = "INR";
    this.taxPercent = 5;
    this.discountPercent = 10;
    AppConfig.#instance = this;
  }
  static #instance = null;
  static getInstance() { return new AppConfig(); }
  summary() {
    return `AppConfig -> currency=${this.currency}, tax=${this.taxPercent}%, discount=${this.discountPercent}%`;
  }
}
// Demo hook
document.getElementById("btnSingleton").addEventListener("click", () => {
  const a = AppConfig.getInstance();
  const b = AppConfig.getInstance();
  log(a.summary());
  log(`Same instance?`, a === b ? "YES ✅" : "NO ❌");
});

/* =========================================================
   2) FACTORY METHOD — UserFactory
   ========================================================= */
class User { constructor(name) { this.name = name; } role() { return "User"; } }
class Customer extends User { role(){return "Customer";} }
class DeliveryPartner extends User { role(){return "DeliveryPartner";} }
class Restaurant extends User { role(){return "Restaurant";} }

class UserFactory {
  static create(type, name) {
    switch (type) {
      case "customer": return new Customer(name);
      case "partner":  return new DeliveryPartner(name);
      case "restaurant": return new Restaurant(name);
      default: throw new Error("Unknown user type: " + type);
    }
  }
}
// Demo hook
document.getElementById("btnFactory").addEventListener("click", () => {
  const u1 = UserFactory.create("customer", "Asha");
  const u2 = UserFactory.create("partner", "Rahul");
  const u3 = UserFactory.create("restaurant", "Biryani House");
  [u1,u2,u3].forEach(u => log(`User: ${u.name} [${u.role()}]`));
});

/* =========================================================
   3) ABSTRACT FACTORY — Payment families
      Each family produces two related objects that must work together:
      - Processor (process(amount))
      - Receipt (render(details))
   ========================================================= */
// Family interfaces (by convention)
class PaymentProcessor { process(amount){ throw "impl"; } }
class PaymentReceipt { render(details){ throw "impl"; } }

// UPI family
class UpiProcessor extends PaymentProcessor {
  process(amount){ return { method:"UPI", status:"SUCCESS", amount }; }
}
class UpiReceipt extends PaymentReceipt {
  render({method,status,amount}){ return `[UPI RECEIPT] ${status} ₹${amount}`; }
}

// Wallet family
class WalletProcessor extends PaymentProcessor {
  process(amount){ return { method:"Wallet", status:"SUCCESS", amount }; }
}
class WalletReceipt extends PaymentReceipt {
  render({method,status,amount}){ return `[WALLET RECEIPT] ${status} ₹${amount}`; }
}

// COD family
class CodProcessor extends PaymentProcessor {
  process(amount){ return { method:"COD", status:"PENDING", amount }; }
}
class CodReceipt extends PaymentReceipt {
  render({method,status,amount}){ return `[COD RECEIPT] ${status} ₹${amount} (pay on delivery)`; }
}

// Card family
class CardProcessor extends PaymentProcessor {
  process(amount){ return { method:"Card", status:"SUCCESS", amount }; }
}
class CardReceipt extends PaymentReceipt {
  render({method,status,amount}){ return `[CARD RECEIPT] ${status} ₹${amount}`; }
}

// Abstract Factory
class PaymentFamilyFactory {
  static make(familyName) {
    switch (familyName) {
      case "UPI":    return { processor: new UpiProcessor(),    receipt: new UpiReceipt() };
      case "Wallet": return { processor: new WalletProcessor(), receipt: new WalletReceipt() };
      case "COD":    return { processor: new CodProcessor(),    receipt: new CodReceipt() };
      case "Card":   return { processor: new CardProcessor(),   receipt: new CardReceipt() };
      default:       throw new Error("Unknown family " + familyName);
    }
  }
}
// Demo hook
document.getElementById("btnAbstractFactory").addEventListener("click", () => {
  const familyName = document.getElementById("paymentFamily").value;
  const {processor, receipt} = PaymentFamilyFactory.make(familyName);
  const result = processor.process(499);
  log(receipt.render(result));
});

/* =========================================================
   4) BUILDER — PizzaOrderBuilder
   ========================================================= */
class PizzaOrder {
  constructor({size, base, toppings, extraCheese, address, payment}) {
    Object.assign(this, {size, base, toppings, extraCheese, address, payment});
    this.id = Math.floor(Math.random()*1e6);
  }
  toString() {
    return `#${this.id} Pizza(${this.size}, ${this.base}) toppings=[${this.toppings.join(", ")}] cheese=${this.extraCheese?"yes":"no"} -> ${this.address} via ${this.payment}`;
  }
}
class PizzaOrderBuilder {
  constructor(){ this.reset(); }
  reset(){ this._size="Medium"; this._base="Thin"; this._toppings=[]; this._extraCheese=false; this._address=""; this._payment="UPI"; return this; }
  size(v){ this._size=v; return this; }
  base(v){ this._base=v; return this; }
  addTopping(t){ this._toppings.push(t); return this; }
  extraCheese(v=true){ this._extraCheese=v; return this; }
  deliverTo(addr){ this._address=addr; return this; }
  payWith(method){ this._payment=method; return this; }
  build(){ const o = new PizzaOrder({size:this._size, base:this._base, toppings:[...this._toppings], extraCheese:this._extraCheese, address:this._address, payment:this._payment}); this.reset(); return o; }
}

const builder = new PizzaOrderBuilder();
const orderHistory = []; // keep last to clone later

document.getElementById("btnBuilder").addEventListener("click", () => {
  const order = builder
    .size("Large")
    .base("Cheese Burst")
    .addTopping("Paneer")
    .addTopping("Capsicum")
    .addTopping("Olives")
    .extraCheese(true)
    .deliverTo("SR University, Hostel Gate")
    .payWith("Wallet")
    .build();
  orderHistory.push(order);
  log("BUILDER ->", order.toString());
});

/* =========================================================
   5) PROTOTYPE — clone existing order quickly (deep copy)
   ========================================================= */
function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

document.getElementById("btnPrototype").addEventListener("click", () => {
  if (orderHistory.length === 0) { log("No previous pizza to clone. Build one first."); return; }
  const original = orderHistory[orderHistory.length - 1];
  const clonedRaw = deepClone(original);
  // tweak the clone
  clonedRaw.id = Math.floor(Math.random()*1e6);
  clonedRaw.toppings.push("Corn");
  clonedRaw.payment = "Card";
  clonedRaw.address = original.address + " (Block B)";
  const cloned = Object.assign(new PizzaOrder({}), clonedRaw);
  orderHistory.push(cloned);
  log("PROTOTYPE -> cloned & tweaked:", cloned.toString());
});
