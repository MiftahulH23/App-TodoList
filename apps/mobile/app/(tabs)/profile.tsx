// File: apps/mobile/app/(tabs)/profile.tsx
import { View, Text, ScrollView, TouchableOpacity, Switch, Modal } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { supabase } from "../../lib/supabase";

export default function ProfileScreen() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isNotifEnabled, setIsNotifEnabled] = useState(true);

  // State untuk Modal Logout Custom
  const [isLogoutModalVisible, setLogoutModalVisible] = useState(false);

  // Fungsi Eksekusi Logout
  const confirmLogout = async () => {
    setLogoutModalVisible(false); // Tutup modal dulu
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Gagal Keluar:", error.message);
    }
    // _layout.tsx akan otomatis mendeteksi sesi yang hilang dan melempar user ke halaman Login
  };

  return (
    <View className="flex-1 bg-slate-50">
      <ScrollView className="flex-1 px-4 pt-6">
        
        {/* ================= HEADER PROFIL ================= */}
        <View className="items-center mb-8 mt-4">
          <View className="w-24 h-24 bg-indigo-100 rounded-full items-center justify-center mb-4 border-4 border-white shadow-sm">
            <Feather name="user" size={40} color="#4f46e5" />
          </View>
          
          <Text className="text-2xl font-extrabold text-slate-800">Miftahul Huda</Text>
          <Text className="text-sm font-semibold text-slate-500 mt-1">Full-stack Web Developer</Text>
          
          <View className="flex-row items-center mt-2 bg-slate-200/50 px-3 py-1 rounded-full">
            <Feather name="map-pin" size={12} color="#64748b" />
            <Text className="text-xs font-bold text-slate-500 ml-1.5 uppercase tracking-wider">Pekanbaru</Text>
          </View>
        </View>

        {/* ================= SECTION PENGATURAN ================= */}
        <Text className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider ml-2">Pengaturan Aplikasi</Text>
        <View className="bg-white rounded-2xl overflow-hidden border border-slate-200/60 shadow-sm mb-6">
          
          <View className="flex-row items-center justify-between p-4 bg-white border-b border-slate-100">
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-full bg-blue-100 items-center justify-center mr-3">
                <Feather name="bell" size={16} color="#3b82f6" />
              </View>
              <Text className="text-[16px] text-slate-800 font-medium">Notifikasi Tugas</Text>
            </View>
            <Switch value={isNotifEnabled} onValueChange={setIsNotifEnabled} trackColor={{ false: "#cbd5e1", true: "#4f46e5" }} />
          </View>

          <View className="flex-row items-center justify-between p-4 bg-white">
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center mr-3">
                <Feather name="moon" size={16} color="#64748b" />
              </View>
              <Text className="text-[16px] text-slate-800 font-medium">Mode Gelap</Text>
            </View>
            <Switch value={isDarkMode} onValueChange={setIsDarkMode} trackColor={{ false: "#cbd5e1", true: "#4f46e5" }} />
          </View>
        </View>

        {/* ================= SECTION TENTANG & LINK ================= */}
        <Text className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider ml-2">Tentang</Text>
        <View className="bg-white rounded-2xl overflow-hidden border border-slate-200/60 shadow-sm mb-8">
          
          <TouchableOpacity className="flex-row items-center justify-between p-4 bg-white border-b border-slate-100">
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-full bg-emerald-100 items-center justify-center mr-3">
                <Feather name="briefcase" size={16} color="#10b981" />
              </View>
              <Text className="text-[16px] text-slate-800 font-medium">JagoBikinWeb</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#cbd5e1" />
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center justify-between p-4 bg-white border-b border-slate-100">
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-full bg-purple-100 items-center justify-center mr-3">
                <Feather name="youtube" size={16} color="#a855f7" />
              </View>
              <Text className="text-[16px] text-slate-800 font-medium">Supir Introvert</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#cbd5e1" />
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center justify-between p-4 bg-white">
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-full bg-orange-100 items-center justify-center mr-3">
                <Feather name="award" size={16} color="#f97316" />
              </View>
              <Text className="text-[16px] text-slate-800 font-medium">Latar Belakang Akademis</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#cbd5e1" />
          </TouchableOpacity>
        </View>

        {/* ================= TOMBOL LOGOUT UTAMA ================= */}
        <TouchableOpacity 
          onPress={() => setLogoutModalVisible(true)}
          className="bg-white rounded-2xl p-4 border border-red-100 shadow-sm items-center justify-center mb-12 active:bg-red-50"
        >
          <Text className="text-red-500 font-bold text-[16px]">Keluar Akun</Text>
        </TouchableOpacity>

      </ScrollView>

      {/* ==================== CUSTOM LOGOUT CONFIRMATION MODAL ==================== */}
      <Modal 
        visible={isLogoutModalVisible} 
        animationType="fade" 
        transparent={true} 
        onRequestClose={() => setLogoutModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50 px-6">
          <View className="bg-white rounded-2xl w-full max-w-xs p-5 shadow-2xl items-center">
            
            {/* Ikon Logout Merah */}
            <View className="w-12 h-12 bg-red-50 rounded-full items-center justify-center mb-4">
              <Feather name="log-out" size={24} color="#ef4444" style={{ marginLeft: 4 }} />
            </View>
            
            <Text className="text-lg font-bold text-slate-800 text-center mb-2">Keluar Akun?</Text>
            <Text className="text-sm text-slate-500 text-center mb-6 leading-relaxed">
              Apakah kamu yakin ingin keluar? Kamu harus masuk kembali untuk mengelola tugasmu.
            </Text>
            
            <View className="flex-row w-full">
              <TouchableOpacity 
                onPress={() => setLogoutModalVisible(false)} 
                className="flex-1 bg-slate-100 py-3 rounded-xl items-center mr-3"
              >
                <Text className="text-slate-600 font-semibold text-base">Batal</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                onPress={confirmLogout} 
                className="flex-1 bg-red-500 py-3 rounded-xl items-center shadow-md shadow-red-500/20"
              >
                <Text className="text-white font-semibold text-base">Keluar</Text>
              </TouchableOpacity>
            </View>

          </View>
        </View>
      </Modal>

    </View>
  );
}