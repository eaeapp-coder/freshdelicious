import { useState, useEffect } from 'react';
import { supabase, handleSupabaseError } from '../supabase';
import { AppSettings, Product } from '../types';
import { ArrowLeft, MessageCircle, ArrowRight } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';

const DEFAULT_SETTINGS = {
  whatsappNumber: "+1 (786) 806-2838",
  doorDashUrl: "https://www.doordash.com/store/26103813?utm_source=mx_share&aw=cL8yDCYTFNDZGddG",
  uberEatsUrl: "https://www.ubereats.com/store-browse-uuid/ab54a21b-48aa-5ccb-9e78-47cda1d271f9?diningMode=DELIVERY",
  openingHours: ""
};

export default function OrderPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS as AppSettings);
  const [product, setProduct] = useState<Product | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!supabase) return;
      const { data: sets, error: setsErr } = await supabase.from('settings').select('*').eq('id', 'global').single();
      if (setsErr && setsErr.code !== 'PGRST116') handleSupabaseError(setsErr, 'select', 'settings');
      else if (sets) setSettings({ ...DEFAULT_SETTINGS, ...sets } as AppSettings);

      if (productId) {
        const { data: prod, error: prodErr } = await supabase.from('products').select('*').eq('id', productId).single();
        if (prodErr && prodErr.code !== 'PGRST116') handleSupabaseError(prodErr, 'select', 'products');
        else if (prod) setProduct(prod);
      }
    };

    fetchData();

    if (!supabase) return;
    const settingsSub = supabase.channel('order:settings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, fetchData)
      .subscribe();

    let productsSub: ReturnType<typeof supabase.channel> | null = null;
    if (productId) {
      productsSub = supabase.channel('order:products')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, fetchData)
        .subscribe();
    }

    return () => {
      if (!supabase) return;
      supabase.removeChannel(settingsSub);
      if (productsSub) supabase.removeChannel(productsSub);
    };
  }, [productId]);

  const waNumRaw = settings.whatsappNumber || DEFAULT_SETTINGS.whatsappNumber;
  // Format WhatsApp number to digits only for the URL
  const waNum = waNumRaw.replace(/\D/g, ''); 
  
  let waMessage = 'Hello, I would like to place an order!';
  if (product) {
    waMessage = `Hello, I would like to order: ${product.name}!`;
  }
  const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(waMessage)}`;

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-white flex flex-col items-center justify-center p-4 font-sans">
      {/* Background ambient light */}
      <div className="fixed inset-0 z-0 flex items-center justify-center pointer-events-none">
        <div className="w-[80vw] h-[80vw] max-w-[600px] max-h-[600px] bg-primary/10 blur-[100px] rounded-full" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <button 
          onClick={() => navigate('/')} 
          className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors mb-12 text-xs font-bold uppercase tracking-widest"
        >
          <ArrowLeft className="w-4 h-4" /> Back to menu
        </button>

        <div className="text-center mb-12">
          <div className="font-black text-3xl tracking-tighter mb-4 uppercase">
            FRESH & <span className="text-primary">DELICIOUS</span>
          </div>
          
          {product ? (
            <div className="bg-neutral-900/50 border border-white/10 rounded-2xl p-6 mb-6 shadow-2xl">
              <p className="text-neutral-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-2">You selected</p>
              <h2 className="text-3xl font-black uppercase tracking-tight">{product.name}</h2>
              <p className="text-primary font-black mt-2 text-xl">${product.price.toFixed(2)}</p>
            </div>
          ) : (
            <h2 className="text-4xl font-black uppercase tracking-tight">Order Now</h2>
          )}
          <p className="text-neutral-400 mt-2 text-sm font-medium">Choose your preferred delivery or pickup method below.</p>
        </div>

        <div className="flex flex-col gap-4">
          <motion.a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center justify-between bg-[#25D366] text-black font-bold py-4 px-6 rounded-xl hover:opacity-90 w-full"
          >
            <div className="flex items-center gap-3">
              <MessageCircle className="w-6 h-6 fill-current" />
              <span className="uppercase tracking-widest text-sm">WhatsApp Order</span>
            </div>
            <ArrowRight className="w-5 h-5 opacity-50" />
          </motion.a>

          <motion.a
            href={settings.doorDashUrl || DEFAULT_SETTINGS.doorDashUrl}
            target="_blank"
            rel="noreferrer"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center justify-between bg-[#FF3008] text-white font-bold py-4 px-6 rounded-xl hover:opacity-90 w-full"
          >
            <div className="flex items-center gap-3">
               {/* Custom simple DoorDash icon representation */}
              <div className="w-6 h-4 bg-white rounded-full flex items-center justify-center">
                 <div className="w-full h-1 bg-[#FF3008] rounded-full mx-1"></div>
              </div>
              <span className="uppercase tracking-widest text-sm">DoorDash</span>
            </div>
            <span className="text-[10px] uppercase opacity-75">Delivery</span>
          </motion.a>

          <motion.a
            href={settings.uberEatsUrl || DEFAULT_SETTINGS.uberEatsUrl}
            target="_blank"
            rel="noreferrer"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center justify-between bg-black border border-white/20 text-white font-bold py-4 px-6 rounded-xl hover:bg-neutral-800 w-full"
          >
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                  <div className="w-3 h-3 bg-[#06C167] rounded-sm"></div>
              </div>
              <span className="uppercase tracking-widest text-sm">Uber Eats</span>
            </div>
            <span className="text-[10px] uppercase opacity-75">Delivery</span>
          </motion.a>
        </div>
      </div>
    </div>
  );
}
