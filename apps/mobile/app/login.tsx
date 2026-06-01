// File: apps/mobile/app/login.tsx
import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, AppState, KeyboardAvoidingView, Platform, ActivityIndicator, SafeAreaView, ScrollView, Animated } from 'react-native';
import { supabase } from '../lib/supabase';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';

AppState.addEventListener('change', (state) => {
  if (state === 'active') supabase.auth.startAutoRefresh();
  else supabase.auth.stopAutoRefresh();
});

export default function LoginScreen() {
  const [screenState, setScreenState] = useState<'welcome' | 'login' | 'register'>('welcome');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const slideAnim = useRef(new Animated.Value(-150)).current;

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ visible: true, message, type });
    Animated.timing(slideAnim, { toValue: Platform.OS === 'ios' ? 60 : 40, duration: 300, useNativeDriver: true }).start();
    setTimeout(() => {
      Animated.timing(slideAnim, { toValue: -150, duration: 300, useNativeDriver: true }).start(() => setToast({ visible: false, message: '', type: 'success' }));
    }, 3000);
  };

  const handleLogin = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      showToast('Gagal masuk! Periksa kembali email dan kata sandi.', 'error');
      setLoading(false);
    } else {
      showToast('Berhasil masuk!', 'success');
    }
  };

  const handleRegister = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast('Pendaftaran berhasil! Silakan masuk.', 'success');
      setPassword('');
      setScreenState('login');
    }
    setLoading(false);
  };

  return (
    <View className="flex-1 bg-white">
      
      <Animated.View style={{ transform: [{ translateY: slideAnim }], position: 'absolute', top: 0, left: 0, right: 0, zIndex: 100, alignItems: 'center' }}>
        <View className={`flex-row items-center px-5 py-3.5 rounded-full shadow-xl max-w-[90%] border ${toast.type === 'success' ? 'bg-emerald-50 border-emerald-100 shadow-emerald-900/10' : 'bg-red-50 border-red-100 shadow-red-900/10'}`}>
          <Feather name={toast.type === 'success' ? 'check-circle' : 'alert-circle'} size={20} color={toast.type === 'success' ? '#10b981' : '#ef4444'} />
          <Text className={`ml-3 font-semibold text-[15px] ${toast.type === 'success' ? 'text-emerald-700' : 'text-red-700'}`}>{toast.message}</Text>
        </View>
      </Animated.View>

      {screenState === 'welcome' ? (
        <SafeAreaView className="flex-1 bg-slate-50">
          <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
            {/* Lebar dibuat full, padding disesuaikan */}
            <View className="flex-1 my-auto justify-center items-center px-5 py-12 w-full mx-auto">
              
              <Text className="text-sm font-extrabold text-indigo-600 mb-6 uppercase tracking-widest">Mulai Sekarang</Text>

              <View className="items-center justify-center mb-8 w-full h-[320px]">
                <View className="absolute w-[280px] h-[280px] bg-indigo-100/80 rounded-full" />
                <View className="w-[170px] h-[330px] bg-slate-900 rounded-[40px] border-[6px] border-slate-800 shadow-2xl p-4 items-center overflow-hidden">
                  <View className="w-16 h-4 bg-slate-950 absolute top-0 rounded-b-xl z-20" />
                  <Text className="text-white font-extrabold text-2xl mt-8 tracking-wider">21:43</Text>
                  <Text className="text-slate-400 text-[9px] font-medium mb-6">Jumat, 02 Desember</Text>

                  <View className="w-[90%] bg-red-100 rounded-xl p-2.5 mb-3 flex-row items-center">
                    <View className="w-5 h-5 bg-red-500 rounded-full mr-2 items-center justify-center"><Feather name="github" size={10} color="white" /></View>
                    <View className="flex-1"><Text className="text-red-700 font-bold text-[9px]">Repo Ter-update</Text></View>
                    <Text className="text-red-500/80 font-bold text-[7px]">2 Min</Text>
                  </View>

                  <View className="w-[115%] bg-white rounded-2xl p-3 mb-3 shadow-xl shadow-indigo-900/50 z-10 flex-row items-center border border-slate-100">
                    <View className="w-8 h-8 bg-indigo-100 rounded-full mr-3 items-center justify-center"><Feather name="check-circle" size={16} color="#4f46e5" /></View>
                    <View className="flex-1">
                      <View className="flex-row justify-between items-center mb-0.5">
                        <Text className="text-slate-800 font-extrabold text-[12px]">Tugas Selesai</Text>
                        <Text className="text-slate-400 font-bold text-[8px]">3 Mins</Text>
                      </View>
                      <Text className="text-slate-500 text-[9px] font-medium leading-tight">Mod bus ETS2 siap digunakan untuk live stream 🔥</Text>
                    </View>
                  </View>

                  <View className="w-[90%] bg-emerald-100 rounded-xl p-2.5 flex-row items-center">
                    <View className="w-5 h-5 bg-emerald-500 rounded-full mr-2 items-center justify-center"><Feather name="mail" size={10} color="white" /></View>
                    <View className="flex-1"><Text className="text-emerald-700 font-bold text-[9px]">JagoBikinWeb Client</Text></View>
                    <Text className="text-emerald-500/80 font-bold text-[7px]">5 Min</Text>
                  </View>
                </View>
              </View>

              <View className="items-center mb-10 w-full">
                <Text className="text-3xl font-extrabold text-slate-800 mb-3 text-center tracking-tight">TugasKu</Text>
                <Text className="text-center text-slate-500 text-base leading-relaxed px-4 font-medium">
                  Selesaikan tugas secara terstruktur {'\n'} dan tingkatkan produktivitasmu.
                </Text>
              </View>

              <View className="w-full">
                <TouchableOpacity onPress={() => setScreenState('register')} className="w-full bg-indigo-600 rounded-full py-4 items-center mb-4 shadow-sm">
                  <Text className="text-white font-bold text-[17px]">Buat Akun Baru</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setScreenState('login')} className="items-center py-2">
                  <Text className="text-slate-500 font-medium text-base">Sudah punya akun? <Text className="text-indigo-600 font-bold">Masuk</Text></Text>
                </TouchableOpacity>
              </View>

            </View>
          </ScrollView>
        </SafeAreaView>

      ) : (
        <SafeAreaView className="flex-1 bg-white">
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1">
            <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
              
              {/* Max-w-sm dihapus, padding disesuaikan */}
              <View className="flex-1 my-auto justify-center px-6 py-12 w-full mx-auto">
                <View className="mb-8">
                  <TouchableOpacity onPress={() => setScreenState('welcome')} className="w-10 h-10 justify-center mb-4 -ml-2">
                    <Feather name="chevron-left" size={32} color="#000" />
                  </TouchableOpacity>
                  
                  <Text className="text-3xl font-bold text-slate-900 tracking-tight mb-2">
                    {screenState === 'login' ? 'Masuk' : 'Daftar Akun'}
                  </Text>
                  <Text className="text-slate-500 text-[17px]">
                    {screenState === 'login' ? 'Selamat datang kembali. Silakan masuk.' : 'Buat akun baru untuk mulai menggunakan TugasKu.'}
                  </Text>
                </View>

                <View className="space-y-4 mb-4">
                  <View className="flex-row items-center bg-[#F2F2F7] rounded-xl px-4 py-4 w-full">
                    <Feather name="mail" size={20} color="#8E8E93" />
                    <TextInput
                      style={Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}}
                      className="flex-1 ml-3 text-slate-900 text-[17px]"
                      onChangeText={setEmail}
                      value={email}
                      placeholder="Alamat Email"
                      placeholderTextColor="#8E8E93"
                      autoCapitalize="none"
                      keyboardType="email-address"
                    />
                  </View>

                  <View className="flex-row items-center bg-[#F2F2F7] rounded-xl px-4 py-4 mt-4 w-full">
                    <Feather name="lock" size={20} color="#8E8E93" />
                    <TextInput
                      style={Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}}
                      className="flex-1 ml-3 text-slate-900 text-[17px]"
                      onChangeText={setPassword}
                      value={password}
                      secureTextEntry={true}
                      placeholder="Kata Sandi (Min. 6 Karakter)"
                      placeholderTextColor="#8E8E93"
                      autoCapitalize="none"
                    />
                  </View>
                </View>

                <View className="mb-8">
                  {screenState === 'login' && (
                    <TouchableOpacity className="self-end mt-2">
                      <Text className="text-[15px] font-semibold text-indigo-600">Lupa Kata Sandi?</Text>
                    </TouchableOpacity>
                  )}
                </View>

                <TouchableOpacity 
                  disabled={loading} 
                  onPress={screenState === 'login' ? handleLogin : handleRegister}
                  className="bg-indigo-600 rounded-full py-4 items-center shadow-sm mb-6 w-full"
                >
                  {loading ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text className="text-white font-bold text-[17px]">
                      {screenState === 'login' ? 'Masuk' : 'Daftar Sekarang'}
                    </Text>
                  )}
                </TouchableOpacity>

                <View className="flex-row justify-center items-center">
                  <Text className="text-slate-500 text-[15px]">
                    {screenState === 'login' ? "Belum punya akun? " : 'Sudah punya akun? '}
                  </Text>
                  <TouchableOpacity onPress={() => setScreenState(screenState === 'login' ? 'register' : 'login')}>
                    <Text className="text-indigo-600 font-semibold text-[15px]">
                      {screenState === 'login' ? 'Daftar' : 'Masuk'}
                    </Text>
                  </TouchableOpacity>
                </View>
                
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      )}
    </View>
  );
}