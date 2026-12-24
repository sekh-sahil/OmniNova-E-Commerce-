import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api';
const StoreContext = createContext(null);
export function StoreProvider({children}) {
 const [cart,setCart]=useState(()=>JSON.parse(localStorage.getItem('omninova_cart')||'[]'));
 const [user,setUser]=useState(()=>JSON.parse(localStorage.getItem('omninova_user')||'null'));
 const [wishlist,setWishlist]=useState(()=>JSON.parse(localStorage.getItem('omninova_wishlist')||'[]'));
 useEffect(()=>localStorage.setItem('omninova_cart',JSON.stringify(cart)),[cart]);
 useEffect(()=>localStorage.setItem('omninova_wishlist',JSON.stringify(wishlist)),[wishlist]);
 const addToCart=(product)=>setCart(old=>{const found=old.find(x=>x._id===product._id);return found?old.map(x=>x._id===product._id?{...x,quantity:Math.min(x.quantity+1,product.stock)}:x):[...old,{...product,quantity:1}]});
 const changeQty=(id,quantity)=>setCart(old=>old.map(x=>x._id===id?{...x,quantity:Math.max(1,Math.min(Number(quantity)||1,x.stock))}:x));
 const removeFromCart=id=>setCart(old=>old.filter(x=>x._id!==id));
 const toggleWishlist=product=>setWishlist(old=>old.some(x=>x._id===product._id)?old.filter(x=>x._id!==product._id):[...old,product]);
 const login=async(email,password)=>{const {data}=await api.post('/auth/login',{email,password});localStorage.setItem('omninova_token',data.token);localStorage.setItem('omninova_user',JSON.stringify(data.user));setUser(data.user);return data.user;};
 const register=async(name,email,password)=>{const {data}=await api.post('/auth/register',{name,email,password});localStorage.setItem('omninova_token',data.token);localStorage.setItem('omninova_user',JSON.stringify(data.user));setUser(data.user);return data.user;};
 const logout=()=>{localStorage.removeItem('omninova_token');localStorage.removeItem('omninova_user');setUser(null);};
 const value=useMemo(()=>({cart,user,wishlist,toggleWishlist,addToCart,changeQty,removeFromCart,login,register,logout,setCart}),[cart,user,wishlist]);
 return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
export const useStore=()=>useContext(StoreContext);
