import { useState, useEffect } from 'react';
import { supabase, useAuth, handleSupabaseError } from '../supabase';
import { AppSettings, Product, GalleryItem } from '../types';
import { LogOut, Plus, Trash2, Save, X, Edit, Phone, Clock, Link as LinkIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DEFAULT_SETTINGS = {
  whatsappNumber: "+1 (786) 806-2838",
  doorDashUrl: "https://www.doordash.com/store/26103813?utm_source=mx_share&aw=cL8yDCYTFNDZGddG",
  uberEatsUrl: "https://www.ubereats.com/store-browse-uuid/ab54a21b-48aa-5ccb-9e78-47cda1d271f9?diningMode=DELIVERY",
  openingHours: "Mon-Sat: 11am - 10pm | Sun: 12pm - 9pm"
};

export default function AdminDashboard() {
  const { user, loading: authLoading, loginWithEmail, signUpWithEmail, logout } = useAuth();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);

  const handleAuth = async () => {
    setLoggingIn(true);
    try {
      if (isSignUp) {
        await signUpWithEmail(email, password);
        alert('SignUp succeeded! If it asks for confirmation, please check your email.');
      } else {
        await loginWithEmail(email, password);
      }
    } catch (error: any) {
      alert(error.message || 'Authentication failed');
    } finally {
      setLoggingIn(false);
    }
  };
  
  const [products, setProducts] = useState<Product[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [settings, setSettings] = useState<AppSettings>({...DEFAULT_SETTINGS} as AppSettings);
  
  const [isEditingSettings, setIsEditingSettings] = useState(false);
  const [settingsForm, setSettingsForm] = useState<AppSettings>({...DEFAULT_SETTINGS} as AppSettings);

  const [isEditingProduct, setIsEditingProduct] = useState<string | null>(null);
  const [productForm, setProductForm] = useState<Partial<Product>>({});

  const [isEditingGallery, setIsEditingGallery] = useState<string | null>(null);
  const [galleryForm, setGalleryForm] = useState<Partial<GalleryItem>>({});

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      if (!supabase) return;
      const { data: prods, error: prodsErr } = await supabase.from('products').select('*');
      if (prodsErr) handleSupabaseError(prodsErr, 'select', 'products');
      else if (prods) setProducts(prods.sort((a, b) => b.createdAt - a.createdAt));

      const { data: gal, error: galErr } = await supabase.from('gallery').select('*');
      if (galErr) handleSupabaseError(galErr, 'select', 'gallery');
      else if (gal) setGalleryItems(gal.sort((a, b) => b.createdAt - a.createdAt));

      const { data: sets, error: setsErr } = await supabase.from('settings').select('*').eq('id', 'global').single();
      if (setsErr && setsErr.code !== 'PGRST116') handleSupabaseError(setsErr, 'select', 'settings');
      else if (sets) {
        setSettings({ ...DEFAULT_SETTINGS, ...sets } as AppSettings);
        setSettingsForm({ ...DEFAULT_SETTINGS, ...sets } as AppSettings);
      }
    };

    fetchData();

    if (!supabase) return;
    const productsSub = supabase.channel('admin:products')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, fetchData)
      .subscribe();

    const gallerySub = supabase.channel('admin:gallery')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gallery' }, fetchData)
      .subscribe();

    const settingsSub = supabase.channel('admin:settings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, fetchData)
      .subscribe();

    return () => {
      if (!supabase) return;
      supabase.removeChannel(productsSub);
      supabase.removeChannel(gallerySub);
      supabase.removeChannel(settingsSub);
    };
  }, [user]);

  if (authLoading) return <div className="min-h-screen bg-[#0F0F0F] text-white flex items-center justify-center font-sans tracking-widest uppercase text-xs">Loading...</div>;

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] text-white flex flex-col items-center justify-center p-4 font-sans">
        <div className="bg-neutral-900/50 p-8 rounded-none border border-white/10 max-w-sm w-full text-center shadow-2xl">
          <div className="font-black text-2xl tracking-tighter mb-8 uppercase">
            ADMIN <span className="text-primary">PANEL</span>
          </div>
          <p className="text-neutral-400 mb-8 max-w-xs mx-auto text-sm">Please sign in to manage your restaurant menu and settings.</p>
          <div className="space-y-4 mb-4">
            <input 
              type="email" 
              placeholder="Email" 
              value={email} 
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-[#0F0F0F] border border-white/10 p-3 rounded text-white"
            />
            <input 
              type="password" 
              placeholder="Password" 
              value={password} 
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-[#0F0F0F] border border-white/10 p-3 rounded text-white"
            />
          </div>
          <button 
            onClick={handleAuth}
            className="w-full bg-white text-black py-3 rounded uppercase font-black tracking-widest text-[10px] hover:bg-neutral-200 transition-colors cursor-pointer mb-2"
          >
            {loggingIn ? (isSignUp ? 'Signing Up...' : 'Logging in...') : (isSignUp ? 'Sign Up' : 'Sign In')}
          </button>
          
          <button 
            onClick={() => setIsSignUp(!isSignUp)}
            className="w-full bg-transparent text-neutral-400 py-2 text-[10px] uppercase hover:text-white transition-colors cursor-pointer mb-4"
          >
            {isSignUp ? 'Already have an account? Sign In' : 'Need an account? Sign Up'}
          </button>

          <button 
            onClick={() => navigate('/')}
            className="w-full bg-transparent border border-white/20 text-white py-3 rounded uppercase font-black tracking-widest text-[10px] hover:bg-white/5 transition-colors cursor-pointer"
          >
            Back to Website
          </button>
        </div>
      </div>
    );
  }

  const handleSaveSettings = async () => {
    if (!supabase) return alert('Supabase is not configured properly.');
    try {
      const dataToSave = {
        id: 'global',
        whatsappNumber: settingsForm.whatsappNumber,
        doorDashUrl: settingsForm.doorDashUrl,
        uberEatsUrl: settingsForm.uberEatsUrl,
        openingHours: settingsForm.openingHours,
        updatedAt: Date.now()
      };
      
      const { error } = await supabase.from('settings').upsert(dataToSave);
      if (error) throw error;
      
      setIsEditingSettings(false);
    } catch (error) {
      handleSupabaseError(error, 'upsert', 'settings');
    }
  };

  const handleSaveProduct = async () => {
    if (!supabase) return alert('Supabase is not configured properly.');
    try {
      const time = Date.now();
      if (isEditingProduct === 'new') {
        const dataToSave = {
          name: productForm.name || "New Product",
          description: productForm.description || "Description",
          price: parseFloat((productForm.price as any) || "0"),
          imageUrl: productForm.imageUrl || "https://images.unsplash.com/photo-1619881589316-56c7f9e6b587?q=80&w=800&auto=format&fit=crop",
          isActive: productForm.isActive !== false,
          createdAt: time,
          updatedAt: time
        };
        const { error } = await supabase.from('products').insert([dataToSave]);
        if (error) throw error;
      } else if (isEditingProduct) {
        const prod = products.find(p => p.id === isEditingProduct);
        if (!prod) return;
        
        const dataToSave = {
          name: productForm.name || prod.name,
          description: productForm.description || prod.description,
          price: parseFloat((productForm.price as any) || "0"),
          imageUrl: productForm.imageUrl || prod.imageUrl,
          isActive: productForm.isActive,
          updatedAt: time
        };
        const { error } = await supabase.from('products').update(dataToSave).eq('id', isEditingProduct);
        if (error) throw error;
      }
      setIsEditingProduct(null);
      setProductForm({});
    } catch (error) {
      handleSupabaseError(error, 'upsert', 'products');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!supabase) return alert('Supabase is not configured properly.');
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        const { error } = await supabase.from('products').delete().eq('id', id);
        if (error) throw error;
      } catch (error) {
        handleSupabaseError(error, 'delete', 'products');
      }
    }
  };

  const handleSeedProducts = async () => {
    if (!supabase) return alert('Supabase is not configured properly.');
    if (confirm('This will add 6 default products to the database. Proceed?')) {
      try {
        const time = Date.now();
        const seedProducts = [
          {
            name: 'Classic Choripán',
            description: 'Grilled Argentine sausage with homemade chimichurri on a crusty roll.',
            price: 12.99,
            imageUrl: 'https://images.unsplash.com/photo-1619881589316-56c7f9e6b587?q=80&w=800&auto=format&fit=crop',
            isActive: true,
            createdAt: time,
            updatedAt: time
          },
          {
            name: 'Spicy Choripán',
            description: 'Spicy sausage with our signature hot sauce and pickled onions.',
            price: 13.99,
            imageUrl: 'https://images.unsplash.com/photo-1594221708779-94832f4320d1?q=80&w=800&auto=format&fit=crop',
            isActive: true,
            createdAt: time + 1,
            updatedAt: time + 1
          },
          {
            name: 'Chori-Bacon',
            description: 'Our classic choripán wrapped in crispy bacon with melted provolone cheese.',
            price: 15.99,
            imageUrl: 'https://images.unsplash.com/photo-1608897013039-887f214b985c?q=80&w=800&auto=format&fit=crop',
            isActive: true,
            createdAt: time + 2,
            updatedAt: time + 2
          },
          {
            name: 'Empanada de Carne',
            description: 'Traditional baked pastry filled with seasoned ground beef, onions, and olives.',
            price: 4.99,
            imageUrl: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?q=80&w=800&auto=format&fit=crop',
            isActive: true,
            createdAt: time + 3,
            updatedAt: time + 3
          },
          {
            name: 'Empanada de Pollo',
            description: 'Baked pastry filled with shredded chicken, peppers, and savory spices.',
            price: 4.50,
            imageUrl: 'https://images.unsplash.com/photo-1579631622345-0d048d28edcb?q=80&w=800&auto=format&fit=crop',
            isActive: true,
            createdAt: time + 4,
            updatedAt: time + 4
          },
          {
            name: 'Papas Fritas Provenzal',
            description: 'Crispy french fries tossed with fresh garlic and parsley.',
            price: 6.99,
            imageUrl: 'https://images.unsplash.com/photo-1630431341973-02e1b662cecb?q=80&w=800&auto=format&fit=crop',
            isActive: true,
            createdAt: time + 5,
            updatedAt: time + 5
          }
        ];
        
        const { error } = await supabase.from('products').insert(seedProducts);
        if (error) throw error;
      } catch (error) {
        handleSupabaseError(error, 'insert', 'products');
      }
    }
  };

  const handleSaveGallery = async () => {
    if (!supabase) return alert('Supabase is not configured properly.');
    try {
      const time = Date.now();
      if (isEditingGallery === 'new') {
        const { error } = await supabase.from('gallery').insert([{
          imageUrl: galleryForm.imageUrl || "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=800&auto=format&fit=crop",
          createdAt: time
        }]);
        if (error) throw error;
      }
      setIsEditingGallery(null);
      setGalleryForm({});
    } catch (error) {
      handleSupabaseError(error, 'insert', 'gallery');
    }
  };

  const handleDeleteGallery = async (id: string) => {
    if (!supabase) return alert('Supabase is not configured properly.');
    if (confirm('Are you sure you want to delete this image?')) {
      try {
        const { error } = await supabase.from('gallery').delete().eq('id', id);
        if (error) throw error;
      } catch (error) {
        handleSupabaseError(error, 'delete', 'gallery');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-white p-4 md:p-10 font-sans">
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-col md:flex-row items-center justify-between gap-4 mb-12 border-b border-white/10 pb-8">
          <div>
            <div className="font-black text-3xl tracking-tighter uppercase">
              ADMIN <span className="text-primary">PANEL</span>
            </div>
            <p className="text-neutral-400 text-xs font-bold uppercase tracking-widest mt-1">Manage Fresh & Delicious</p>
          </div>
          <div className="flex gap-3">
             <button onClick={() => navigate('/')} className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded text-[10px] font-black uppercase tracking-widest transition-colors border border-white/10">
              View Live Site
            </button>
            <button onClick={logout} className="flex items-center gap-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 px-4 py-2 rounded text-[10px] font-black uppercase tracking-widest transition-colors cursor-pointer border border-red-500/20">
              <LogOut className="w-3 h-3" /> Sign Out
            </button>
          </div>
        </header>

        {/* Global Settings Section */}
        <section className="bg-neutral-900/50 border border-white/10 rounded-none p-6 md:p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black uppercase tracking-tighter">App Settings</h2>
             {!isEditingSettings && (
               <button onClick={() => setIsEditingSettings(true)} className="flex items-center gap-2 text-primary hover:text-primary bg-primary/10 px-4 py-2 rounded text-[10px] font-black uppercase tracking-widest transition-colors cursor-pointer border border-primary/20">
                  <Edit className="w-3 h-3" /> Edit
               </button>
             )}
          </div>

          {isEditingSettings ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-neutral-400 text-[10px] font-bold uppercase tracking-widest mb-2">WhatsApp Number</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-3.5 text-neutral-500" />
                    <input 
                      type="text" 
                      value={settingsForm.whatsappNumber || ''} 
                      onChange={e => setSettingsForm({...settingsForm, whatsappNumber: e.target.value})}
                      className="w-full bg-[#0F0F0F] border border-white/10 rounded py-3 pl-10 pr-4 text-white focus:outline-none focus:border-primary"
                      placeholder="+1 (786) 806-2838"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-400 text-[10px] font-bold uppercase tracking-widest mb-2">DoorDash URL</label>
                  <div className="relative">
                    <LinkIcon className="w-4 h-4 absolute left-3 top-3.5 text-neutral-500" />
                    <input 
                      type="text" 
                      value={settingsForm.doorDashUrl || ''} 
                      onChange={e => setSettingsForm({...settingsForm, doorDashUrl: e.target.value})}
                      className="w-full bg-[#0F0F0F] border border-white/10 rounded py-3 pl-10 pr-4 text-white focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-400 text-[10px] font-bold uppercase tracking-widest mb-2">UberEats URL</label>
                  <div className="relative">
                    <LinkIcon className="w-4 h-4 absolute left-3 top-3.5 text-neutral-500" />
                    <input 
                      type="text" 
                      value={settingsForm.uberEatsUrl || ''} 
                      onChange={e => setSettingsForm({...settingsForm, uberEatsUrl: e.target.value})}
                      className="w-full bg-[#0F0F0F] border border-white/10 rounded py-3 pl-10 pr-4 text-white focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-neutral-400 text-[10px] font-bold uppercase tracking-widest mb-2">Opening Hours</label>
                <div className="relative h-[calc(100%-2rem)]">
                  <Clock className="w-4 h-4 absolute left-3 top-3.5 text-neutral-500" />
                  <textarea 
                    value={settingsForm.openingHours || ''} 
                    onChange={e => setSettingsForm({...settingsForm, openingHours: e.target.value})}
                    className="w-full h-full min-h-[140px] bg-[#0F0F0F] border border-white/10 rounded py-3 pl-10 pr-4 text-white focus:outline-none focus:border-primary resize-none"
                    placeholder="Mon-Sun: 11am - 10pm"
                  />
                </div>
              </div>
              <div className="md:col-span-2 flex justify-end gap-3 mt-4">
                 <button onClick={() => { setIsEditingSettings(false); setSettingsForm(settings); }} className="px-6 py-2.5 bg-transparent border border-white/20 rounded font-black uppercase text-[10px] tracking-widest text-neutral-400 hover:text-white transition-colors">
                  Cancel
                 </button>
                 <button onClick={handleSaveSettings} className="flex items-center gap-2 bg-primary hover:bg-secondary hover:text-black text-black px-6 py-2.5 rounded font-black uppercase text-[10px] tracking-widest transition-colors shadow-lg shadow-primary/20">
                  <Save className="w-4 h-4" /> Save Settings
                 </button>
              </div>
            </div>
          ) : (
             <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                <div className="bg-[#0F0F0F] p-4 border border-white/10">
                  <p className="text-neutral-500 text-[10px] font-bold uppercase tracking-widest mb-1">WhatsApp</p>
                  <p className="font-bold text-sm truncate">{settings.whatsappNumber || 'Not set'}</p>
                </div>
                <div className="bg-[#0F0F0F] p-4 border border-white/10">
                  <p className="text-neutral-500 text-[10px] font-bold uppercase tracking-widest mb-1">DoorDash</p>
                  <p className="font-bold text-sm truncate">{settings.doorDashUrl ? 'Configured' : 'Not set'}</p>
                </div>
                <div className="bg-[#0F0F0F] p-4 border border-white/10">
                  <p className="text-neutral-500 text-[10px] font-bold uppercase tracking-widest mb-1">UberEats</p>
                  <p className="font-bold text-sm truncate">{settings.uberEatsUrl ? 'Configured' : 'Not set'}</p>
                </div>
                <div className="bg-[#0F0F0F] p-4 border border-white/10">
                  <p className="text-neutral-500 text-[10px] font-bold uppercase tracking-widest mb-1">Hours</p>
                  <p className="font-bold text-sm truncate">{settings.openingHours || 'Not set'}</p>
                </div>
             </div>
          )}
        </section>

        {/* Menu Management Section */}
        <section className="bg-neutral-900/50 border border-white/10 p-6 md:p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black uppercase tracking-tighter">Menu Items</h2>
            <div className="flex items-center gap-3">
              {products.length === 0 && (
                <button 
                  onClick={handleSeedProducts}
                  className="flex items-center gap-2 bg-transparent text-primary px-4 py-2 rounded font-black uppercase tracking-widest text-[10px] transition-colors shadow-lg cursor-pointer border border-primary/30 hover:bg-primary/10"
                >
                  <Plus className="w-3 h-3" /> Seed Menu (6 Items)
                </button>
              )}
              {!isEditingProduct && (
                <button 
                  onClick={() => {
                    setIsEditingProduct('new');
                    setProductForm({ isActive: true, price: 0 });
                  }}
                  className="flex items-center gap-2 bg-primary hover:bg-secondary hover:text-black text-black px-4 py-2 rounded font-black uppercase tracking-widest text-[10px] transition-colors shadow-lg shadow-primary/20 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Product
                </button>
              )}
            </div>
          </div>

          {isEditingProduct && (
            <div className="bg-[#0F0F0F] border border-primary/30 p-6 mb-8 relative">
               <button onClick={() => setIsEditingProduct(null)} className="absolute top-4 right-4 text-neutral-500 hover:text-white transition-colors cursor-pointer">
                  <X className="w-5 h-5" />
               </button>
               <h3 className="text-xl font-black uppercase tracking-tight mb-6">{isEditingProduct === 'new' ? 'New Menu Item' : 'Edit Item'}</h3>
               
               <div className="grid md:grid-cols-2 gap-6">
                 <div>
                   <label className="block text-neutral-400 text-[10px] font-bold uppercase tracking-widest mb-2">Name</label>
                   <input type="text" value={productForm.name || ''} onChange={e => setProductForm({...productForm, name: e.target.value})} className="w-full bg-neutral-900 border border-white/10 rounded py-3 px-4 text-white focus:outline-none focus:border-primary" placeholder="e.g. Classic Choripán" />
                 </div>
                 <div>
                   <label className="block text-neutral-400 text-[10px] font-bold uppercase tracking-widest mb-2">Price ($)</label>
                   <input type="number" step="0.01" value={productForm.price || ''} onChange={e => setProductForm({...productForm, price: parseFloat(e.target.value)})} className="w-full bg-neutral-900 border border-white/10 rounded py-3 px-4 text-white focus:outline-none focus:border-primary" placeholder="12.99" />
                 </div>
                 <div className="md:col-span-2">
                   <label className="block text-neutral-400 text-[10px] font-bold uppercase tracking-widest mb-2">Description</label>
                   <textarea value={productForm.description || ''} onChange={e => setProductForm({...productForm, description: e.target.value})} className="w-full bg-neutral-900 border border-white/10 rounded py-3 px-4 text-white focus:outline-none focus:border-primary resize-none h-24" placeholder="Describe the juicy details..." />
                 </div>
                 <div className="md:col-span-2">
                   <label className="block text-neutral-400 text-[10px] font-bold uppercase tracking-widest mb-2">Image URL (Unsplash or similar)</label>
                   <input type="text" value={productForm.imageUrl || ''} onChange={e => setProductForm({...productForm, imageUrl: e.target.value})} className="w-full bg-neutral-900 border border-white/10 rounded py-3 px-4 text-white focus:outline-none focus:border-primary" placeholder="https://..." />
                   {productForm.imageUrl && (
                     <div className="mt-4 w-32 h-32 overflow-hidden border border-white/10">
                        <img src={productForm.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                     </div>
                   )}
                 </div>
                 <div className="md:col-span-2 flex items-center gap-3">
                    <input type="checkbox" id="isActive" checked={productForm.isActive !== false} onChange={e => setProductForm({...productForm, isActive: e.target.checked})} className="w-5 h-5 rounded border-neutral-700 text-primary focus:ring-primary focus:ring-offset-[#0F0F0F] bg-neutral-900" />
                    <label htmlFor="isActive" className="text-neutral-300 font-bold uppercase tracking-widest text-[10px]">Item is active and visible on the menu</label>
                 </div>
               </div>
               
               <div className="flex justify-end gap-3 mt-8">
                 <button onClick={handleSaveProduct} className="flex items-center gap-2 bg-primary hover:bg-secondary hover:text-black text-black px-8 py-3 rounded font-black uppercase tracking-widest text-[10px] transition-colors shadow-lg shadow-primary/20 cursor-pointer">
                  <Save className="w-4 h-4" /> Save Product
                 </button>
               </div>
            </div>
          )}

          <div className="space-y-4">
            {products.length === 0 && !isEditingProduct ? (
              <div className="text-center py-12 text-neutral-500 border border-dashed border-neutral-800 bg-[#0F0F0F]">
                <p className="mb-4 text-sm font-bold uppercase tracking-wider">No products found</p>
              </div>
            ) : (
              products.map(product => (
                <div key={product.id} className={`flex items-center justify-between p-4 bg-[#0F0F0F] border transition-all ${!product.isActive ? 'border-red-500/20 opacity-60' : 'border-white/10 hover:border-white/20'}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 overflow-hidden shrink-0">
                      <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-black uppercase tracking-tight text-lg">{product.name}</h4>
                      <p className="text-neutral-500 text-sm font-bold">${product.price.toFixed(2)} {!product.isActive && <span className="text-red-500 ml-2 text-[10px] uppercase tracking-widest">(Hidden)</span>}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        setIsEditingProduct(product.id);
                        setProductForm(product);
                        window.scrollTo({ top: 300, behavior: 'smooth' });
                      }}
                      className="p-2 bg-transparent border border-white/20 hover:bg-white/10 text-neutral-300 transition-colors cursor-pointer"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteProduct(product.id)}
                      className="p-2 bg-transparent border border-red-500/20 hover:bg-red-500/10 text-red-500 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Gallery Management Section */}
        <section className="bg-neutral-900/50 border border-white/10 p-6 md:p-8 mt-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black uppercase tracking-tighter">Gallery Items</h2>
            {!isEditingGallery && (
              <button 
                onClick={() => {
                  setIsEditingGallery('new');
                  setGalleryForm({});
                }}
                className="flex items-center gap-2 bg-primary hover:bg-secondary hover:text-black text-black px-4 py-2 rounded font-black uppercase tracking-widest text-[10px] transition-colors shadow-lg shadow-primary/20 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Image
              </button>
            )}
          </div>

          {isEditingGallery && (
            <div className="bg-[#0F0F0F] border border-primary/30 p-6 mb-8 relative">
               <button onClick={() => setIsEditingGallery(null)} className="absolute top-4 right-4 text-neutral-500 hover:text-white transition-colors cursor-pointer">
                  <X className="w-5 h-5" />
               </button>
               <h3 className="text-xl font-black uppercase tracking-tight mb-6">New Gallery Image</h3>
               
               <div className="mb-6">
                 <label className="block text-neutral-400 text-[10px] font-bold uppercase tracking-widest mb-2">Image URL</label>
                 <input type="text" value={galleryForm.imageUrl || ''} onChange={e => setGalleryForm({...galleryForm, imageUrl: e.target.value})} className="w-full bg-neutral-900 border border-white/10 rounded py-3 px-4 text-white focus:outline-none focus:border-primary" placeholder="https://..." />
                 {galleryForm.imageUrl && (
                   <div className="mt-4 w-32 h-32 overflow-hidden border border-white/10">
                      <img src={galleryForm.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                   </div>
                 )}
               </div>
               
               <div className="flex justify-end gap-3 mt-8">
                 <button onClick={handleSaveGallery} className="flex items-center gap-2 bg-primary hover:bg-secondary hover:text-black text-black px-8 py-3 rounded font-black uppercase tracking-widest text-[10px] transition-colors shadow-lg shadow-primary/20 cursor-pointer">
                  <Save className="w-4 h-4" /> Save Image
                 </button>
               </div>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {galleryItems.map(item => (
              <div key={item.id} className="group relative border border-white/10 overflow-hidden">
                <img src={item.imageUrl} alt="Gallery" className="w-full aspect-square object-cover" />
                <button 
                  onClick={() => handleDeleteGallery(item.id)}
                  className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded hover:bg-red-500/80 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
