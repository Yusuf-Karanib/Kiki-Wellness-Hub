import product1 from "@/assets/images/product1.jpg";
import product2 from "@/assets/images/product2.jpg";
import { ShoppingCart, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

const PRODUCTS = [
  {
    id: 1,
    name: "Daily Multivitamin Complete",
    brand: "KIKI Essentials",
    price: 24.99,
    image: product1,
  },
  {
    id: 2,
    name: "Pro Flow Yoga Mat",
    brand: "FlowState",
    price: 45.00,
    image: product2,
  },
];

export default function Store() {
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8 mt-4">
        <h1 className="text-3xl font-bold tracking-tight">Store</h1>
        <Button variant="outline" size="icon" className="rounded-full bg-white relative w-12 h-12 border-border/60 shadow-sm" data-testid="button-cart">
          <ShoppingCart size={22} className="text-foreground" />
          <span className="absolute -top-1 -right-1 bg-primary text-white text-[11px] font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-sm">
            2
          </span>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {PRODUCTS.map((product) => (
          <div key={product.id} className="bg-white rounded-[2rem] p-3 shadow-sm border border-border/50 flex flex-col group cursor-pointer" data-testid={`card-product-${product.id}`}>
            <div className="aspect-square bg-neutral-50/50 rounded-2xl mb-4 overflow-hidden relative border border-neutral-100/50">
              <img 
                src={product.image} 
                alt={product.name} 
                className="w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="flex-1 flex flex-col px-1">
              <p className="text-[11px] font-bold text-primary uppercase tracking-wider mb-1">{product.brand}</p>
              <h3 className="font-bold text-sm leading-tight mb-3 line-clamp-2">{product.name}</h3>
              <div className="mt-auto flex items-center justify-between">
                <span className="font-bold text-lg tracking-tight">${product.price}</span>
                <Button size="icon" className="h-9 w-9 rounded-full shadow-sm" data-testid={`button-add-cart-${product.id}`}>
                  <Plus size={18} />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
