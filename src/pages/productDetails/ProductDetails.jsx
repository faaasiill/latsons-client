import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Heart, Share2 } from 'lucide-react';

const ProductDetails = () => {
  const [selectedColor, setSelectedColor] = useState(0);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [selectedStorage, setSelectedStorage] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    pincode: ''
  });

  const product = {
    id: 1,
    name: 'iPhone 15 Pro Max',
    price: '$1,199',
    category: 'mobiles',
    description:
      'The ultimate iPhone with a stunning titanium design, the most advanced camera system, and the powerful A17 Pro chip for unprecedented performance.',
    features: [
      'Titanium Design - Strong. Light. Pro.',
      '6.7-inch Super Retina XDR display',
      'A17 Pro chip for gaming and professional workflows',
      'Pro camera system with 5x Telephoto',
      'Up to 29 hours video playback',
      'Action button for quick access to features',
    ],
    colors: [
      {
        name: 'Natural Titanium',
        hex: '#8b8b8d',
        image:
          'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&q=80',
      },
      {
        name: 'Blue Titanium',
        hex: '#4a5568',
        image:
          'https://images.unsplash.com/photo-1696446702283-ebdecba3a215?w=800&q=80',
      },
      {
        name: 'White Titanium',
        hex: '#f5f5f7',
        image:
          'https://images.unsplash.com/photo-1678652197831-2d180705cd2c?w=800&q=80',
      },
      {
        name: 'Black Titanium',
        hex: '#1d1d1f',
        image:
          'https://images.unsplash.com/photo-1592286927505-34070a47a9ca?w=800&q=80',
      },
    ],
    storage: ['128GB', '256GB', '512GB', '1TB'],
    inStock: true,
  };

  const recommendations = [
    {
      id: 2,
      name: 'iPhone 15 Pro',
      price: '$999',
      image:
        'https://images.unsplash.com/photo-1696446702283-ebdecba3a215?w=800&q=80',
      category: 'mobiles',
    },
    {
      id: 3,
      name: 'iPhone 15 Plus',
      price: '$899',
      image:
        'https://images.unsplash.com/photo-1592286927505-34070a47a9ca?w=800&q=80',
      category: 'mobiles',
    },
    {
      id: 4,
      name: 'iPhone 15',
      price: '$799',
      image:
        'https://images.unsplash.com/photo-1678652197831-2d180705cd2c?w=800&q=80',
      category: 'mobiles',
    },
    {
      id: 5,
      name: 'iPhone 14 Pro',
      price: '$899',
      image:
        'https://images.unsplash.com/photo-1678685888221-c529a2a8f16b?w=800&q=80',
      category: 'mobiles',
    },
  ];

  const handleFormChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = () => {
    // Validate form
    if (!formData.name || !formData.phone || !formData.address || !formData.city || !formData.pincode) {
      alert('Please fill in all fields');
      return;
    }
    
    // Admin WhatsApp number (replace with actual number)
    const adminNumber = '9207928793'; // Replace with admin's WhatsApp number
    
    // Create order message
    const message = `*New Order Received!*%0A%0A*Product:* ${product.name}%0A*Color:* ${product.colors[selectedColor].name}%0A*Storage:* ${product.storage[selectedStorage]}%0A*Quantity:* ${quantity}%0A*Price:* ${product.price}%0A%0A*Customer Details:*%0AName: ${formData.name}%0APhone: ${formData.phone}%0AAddress: ${formData.address}%0ACity: ${formData.city}%0APincode: ${formData.pincode}`;
    
    // Redirect to WhatsApp
    window.open(`https://wa.me/${adminNumber}?text=${message}`, '_blank');
    
    // Close modal and reset form
    setShowModal(false);
    setFormData({
      name: '',
      phone: '',
      address: '',
      city: '',
      pincode: ''
    });
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-50 bg-black/80 backdrop-blur-xl border-b border-zinc-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors">
            <ChevronLeft size={20} />
            <span>Back</span>
          </button>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 mb-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="relative aspect-square rounded-3xl overflow-hidden bg-zinc-900">
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedImage}
                  src={product.colors[selectedColor].image}
                  alt={product.name}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {product.colors.map((color, index) => (
                <motion.button
                  key={index}
                  onClick={() => {
                    setSelectedColor(index);
                    setSelectedImage(index);
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                    selectedImage === index
                      ? 'border-white'
                      : 'border-zinc-800'
                  }`}
                >
                  <img
                    src={color.image}
                    alt={color.name}
                    className="w-full h-full object-cover"
                  />
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* PRODUCT INFO */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* PRODUCT TITLE */}
            <h1 className="text-3xl sm:text-4xl tracking-tighter lg:text-5xl font-semibold">
              {product.name}
            </h1>

            {/* PRICE */}
            <div className="text-4xl tracking-tighter font-semibold">{product.price}</div>

            {/* DESCRIPTION */}
            <p className="text-zinc-400 tracking-tight leading-relaxed">
              {product.description}
            </p>

            {/* COLOR SELECTION */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Color</span>
                <span className="text-sm text-zinc-400">
                  {product.colors[selectedColor].name}
                </span>
              </div>
              <div className="flex gap-3">
                {product.colors.map((color, index) => (
                  <motion.button
                    key={index}
                    onClick={() => setSelectedColor(index)}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className={`w-12 h-12 rounded-full border-2 transition-all ${
                      selectedColor === index
                        ? 'border-white scale-110'
                        : 'border-zinc-700'
                    }`}
                    style={{ backgroundColor: color.hex }}
                  />
                ))}
              </div>
            </div>

            {/* STORAGE */}
            <div className="space-y-3">
              <span className="text-sm font-medium">Storage</span>
              <div className="grid grid-cols-4 gap-3">
                {product.storage.map((storage, index) => (
                  <motion.button
                    key={index}
                    onClick={() => setSelectedStorage(index)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`py-3 px-4 rounded-lg text-sm font-medium transition-colors border ${
                      selectedStorage === index
                        ? 'bg-white text-black border-white'
                        : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    {storage}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* QUANTITY */}
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">Quantity</span>
              <div className="flex items-center gap-3">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 rounded-lg bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center transition-colors"
                >
                  -
                </motion.button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 rounded-lg bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center transition-colors"
                >
                  +
                </motion.button>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex gap-4 pt-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowModal(true)}
                className="flex-1 py-4 bg-white text-black hover:bg-zinc-200 rounded-full font-semibold transition-colors"
              >
                Buy Now
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* FEATURES */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-16"
        >
          <h2 className="text-2xl sm:text-3xl font-bold mb-6">Key Features</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {product.features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                className="p-4 tracking-tight rounded-xl border border-zinc-800"
              >
                <p className="text-zinc-300">{feature}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* RECOMMENDATIONS */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-2xl tracking-tight mt-30 sm:text-3xl font-bold mb-6">
            You May Also Like
          </h2>
          <div className="grid grid-cols-1  sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {recommendations.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="bg-zinc-900 rounded-2xl overflow-hidden cursor-pointer hover:bg-zinc-800 transition-colors"
              >
                <div className="aspect-square bg-zinc-800 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-5">
                  <h3 className="text-lg font-semibold mb-1">
                    {item.name}
                  </h3>
                  <p className="text-zinc-400 text-sm mb-3">{item.category}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-semibold">{item.price}</span>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full text-sm font-medium transition-colors"
                    >
                      View
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* CHECKOUT MODAL */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-zinc-900 rounded-2xl p-6 sm:p-8 max-w-md w-full border border-zinc-800 max-h-[90vh] overflow-y-auto"
            >
              <h2 className="text-2xl font-bold mb-6">Shipping Details</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleFormChange}
                    className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg focus:outline-none focus:border-white transition-colors text-white"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleFormChange}
                    className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg focus:outline-none focus:border-white transition-colors text-white"
                    placeholder="+1 234 567 8900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Address</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleFormChange}
                    rows="3"
                    className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg focus:outline-none focus:border-white transition-colors resize-none text-white"
                    placeholder="Street address, apartment, suite, etc."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">City</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleFormChange}
                      className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg focus:outline-none focus:border-white transition-colors text-white"
                      placeholder="New York"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Pincode</label>
                    <input
                      type="text"
                      name="pincode"
                      value={formData.pincode}
                      onChange={handleFormChange}
                      className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg focus:outline-none focus:border-white transition-colors text-white"
                      placeholder="10001"
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-lg font-medium transition-colors"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSubmit}
                    className="flex-1 py-3 bg-white text-black hover:bg-zinc-200 rounded-lg font-semibold transition-colors"
                  >
                    Place Order
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductDetails;