// File: apps/mobile/app/(tabs)/index.tsx
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Platform, Modal, TextInput, KeyboardAvoidingView } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { Swipeable } from "react-native-gesture-handler";
import DateTimePicker from '@react-native-community/datetimepicker';

type Task = {
  id: string;
  title: string;
  description: string | null;
  priority: 'high' | 'medium' | 'low';
  category: string;
  is_completed: boolean;
  due_date: string | null;
};

export default function TaskScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // State untuk Modal Form Tambah Tugas
  const [isModalVisible, setModalVisible] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState("Pribadi");
  const [newTaskPriority, setNewTaskPriority] = useState<'high' | 'medium' | 'low'>("medium");
  
  // State untuk Date Picker
  const [dueDate, setDueDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [hasDueDate, setHasDueDate] = useState(false);

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return date.toLocaleDateString("id-ID", {
      day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
    }).replace(".", ":");
  };

  const fetchTasks = async () => {
    try {
      const { data, error } = await supabase.from('tasks').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      if (data) setTasks(data);
    } catch (error) {
      console.error("Gagal mengambil data:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleTaskCompletion = async (task: Task) => {
    setTasks(currentTasks => currentTasks.map(t => t.id === task.id ? { ...t, is_completed: !task.is_completed } : t));
    const { error } = await supabase.from('tasks').update({ is_completed: !task.is_completed }).eq('id', task.id);
    if (error) fetchTasks(); 
  };

  const deleteTask = async (id: string) => {
    setTasks(currentTasks => currentTasks.filter(t => t.id !== id));
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) fetchTasks();
  };

  const confirmDelete = (id: string) => {
    if (Platform.OS === 'web') {
      if (window.confirm("Apakah kamu yakin ingin menghapus tugas ini secara permanen?")) deleteTask(id);
    } else {
      Alert.alert("Hapus Tugas", "Apakah kamu yakin ingin menghapus tugas ini secara permanen?", [
        { text: "Batal", style: "cancel" },
        { text: "Hapus", style: "destructive", onPress: () => deleteTask(id) },
      ]);
    }
  };

  const addTask = async () => {
    if (!newTaskTitle.trim()) {
      Platform.OS === 'web' ? window.alert("Judul tugas wajib diisi!") : Alert.alert("Oops!", "Judul tugas wajib diisi!");
      return;
    }

    const newTaskData = {
      title: newTaskTitle,
      description: newTaskDesc.trim() ? newTaskDesc : null,
      category: newTaskCategory,
      priority: newTaskPriority,
      due_date: hasDueDate ? dueDate.toISOString() : null,
    };

    const temporaryId = Math.random().toString();
    const optimisticTask: Task = { ...newTaskData, id: temporaryId, is_completed: false } as Task;
    setTasks([optimisticTask, ...tasks]);
    
    setModalVisible(false);
    setNewTaskTitle("");
    setNewTaskDesc("");
    setNewTaskCategory("Pribadi");
    setNewTaskPriority("medium");
    setHasDueDate(false);

    const { data, error } = await supabase.from('tasks').insert([newTaskData]).select();
    
    if (error) {
      console.error("Gagal menambah tugas:", error);
      fetchTasks();
    } else if (data) {
      setTasks(currentTasks => currentTasks.map(t => t.id === temporaryId ? data[0] : t));
    }
  };

  const renderRightActions = (id: string) => (
    <TouchableOpacity onPress={() => confirmDelete(id)} className="bg-red-500 justify-center items-center" style={{ width: 80 }}>
      <Feather name="trash-2" size={24} color="white" />
    </TouchableOpacity>
  );

  useEffect(() => { fetchTasks(); }, []);

  const categories = ["Kerja", "Kampus", "Konten", "Pribadi"];
  const priorities = [{ label: "High", value: "high", color: "bg-red-100 text-red-600 border-red-200" }, { label: "Med", value: "medium", color: "bg-orange-100 text-orange-600 border-orange-200" }, { label: "Low", value: "low", color: "bg-emerald-100 text-emerald-600 border-emerald-200" }];

  return (
    <View className="flex-1 bg-slate-50">
      <ScrollView className="flex-1 px-4 pt-4">
        <View className="bg-white rounded-2xl overflow-hidden border border-slate-200/60 shadow-sm mb-24">
          {loading ? (
            <View className="p-12 items-center justify-center"><ActivityIndicator size="large" color="#4f46e5" /></View>
          ) : tasks.length === 0 ? (
            <View className="p-12 items-center justify-center"><Text className="text-slate-400 font-medium">Semua kewajiban telah terpenuhi!</Text></View>
          ) : (
            tasks.map((task, index) => (
              <View key={task.id} className="bg-white">
                <Swipeable renderRightActions={() => renderRightActions(task.id)}>
                  <View className="flex-row items-start p-5 bg-white">
                    <TouchableOpacity onPress={() => toggleTaskCompletion(task)} className={`w-6 h-6 rounded-full border-2 mr-4 items-center justify-center mt-0.5 ${task.is_completed ? "bg-indigo-500 border-indigo-500" : "border-slate-300"}`}>
                      {task.is_completed && <Feather name="check" size={14} color="white" />}
                    </TouchableOpacity>
                    <View className="flex-1 flex-col">
                      <View className="flex-row items-start justify-between">
                        <Text className={`text-[17px] flex-1 pr-2 ${task.is_completed ? "text-slate-400 line-through font-normal" : "text-slate-800 font-semibold"}`}>{task.title}</Text>
                        {!task.is_completed && (
                          <View className={`px-2 py-0.5 rounded-full mt-0.5 ${task.priority === "high" ? "bg-red-100" : task.priority === "medium" ? "bg-orange-100" : "bg-emerald-100"}`}>
                            <Text className={`text-[10px] font-extrabold tracking-wider ${task.priority === "high" ? "text-red-600" : task.priority === "medium" ? "text-orange-600" : "text-emerald-600"}`}>{task.priority.toUpperCase()}</Text>
                          </View>
                        )}
                      </View>
                      {task.description && <Text numberOfLines={2} className={`text-sm mt-1.5 leading-relaxed ${task.is_completed ? "text-slate-300" : "text-slate-500"}`}>{task.description}</Text>}
                      <View className="flex-row items-center flex-wrap mt-3 pt-2 border-t border-slate-50">
                        <View className="px-2 py-1 rounded-md bg-slate-100 flex-row items-center mr-3">
                          <Feather name="hash" size={10} color="#64748b" style={{ marginRight: 2 }} />
                          <Text className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{task.category}</Text>
                        </View>
                        {task.due_date && (
                          <View className="flex-row items-center">
                            <Feather name="calendar" size={12} color={task.is_completed ? "#cbd5e1" : "#94a3b8"} style={{ marginRight: 4 }} />
                            <Text className={`text-xs ${task.is_completed ? "text-slate-300" : "text-slate-400 font-medium"}`}>{formatDate(task.due_date)}</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </View>
                </Swipeable>
                {index < tasks.length - 1 && <View className="h-[1px] bg-slate-100 ml-14" />}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* FAB (Floating Action Button) */}
      <TouchableOpacity 
        onPress={() => setModalVisible(true)}
        className="absolute bottom-6 right-6 w-14 h-14 bg-indigo-600 rounded-full items-center justify-center shadow-lg shadow-indigo-600/50"
      >
        <Feather name="plus" size={30} color="white" />
      </TouchableOpacity>

      {/* MODAL FORM CUSTOM iOS STYLE */}
      <Modal visible={isModalVisible} animationType="slide" transparent={true} onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : undefined} 
          className="flex-1 justify-end bg-black/40"
        >
          {/* PERBAIKAN: flex-shrink menggantikan flex-col, memastikan konten tidak bablas nol */}
          <View className="bg-white rounded-t-3xl p-6 pb-8 shadow-xl max-h-[85%] flex-shrink w-full">
            
            <View className="flex-row justify-between items-center mb-5">
              <Text className="text-xl font-bold text-slate-800">Tugas Baru</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} className="p-2 bg-slate-100 rounded-full">
                <Feather name="x" size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            {/* PERBAIKAN: Hilangkan flex-1 dari ScrollView */}
            <ScrollView showsVerticalScrollIndicator={false} className="w-full">
              
              <TextInput
                className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 mb-4 text-slate-800 font-medium text-base"
                placeholder="Apa yang ingin kamu kerjakan?"
                placeholderTextColor="#94a3b8"
                value={newTaskTitle}
                onChangeText={setNewTaskTitle}
                autoFocus={true}
              />

              <TextInput
                className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 mb-5 text-slate-800 text-sm h-24"
                placeholder="Tambahkan rincian deskripsi (opsional)..."
                placeholderTextColor="#94a3b8"
                value={newTaskDesc}
                onChangeText={setNewTaskDesc}
                multiline={true}
                textAlignVertical="top"
              />

              <Text className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Kategori</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-5 flex-row">
                {categories.map((cat) => (
                  <TouchableOpacity 
                    key={cat} 
                    onPress={() => setNewTaskCategory(cat)}
                    className={`px-4 py-2 rounded-full border mr-2 ${newTaskCategory === cat ? "bg-indigo-600 border-indigo-600" : "bg-white border-slate-300"}`}
                  >
                    <Text className={`font-medium ${newTaskCategory === cat ? "text-white" : "text-slate-600"}`}>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <View className="flex-row justify-between mb-6">
                <View className="flex-1 mr-2">
                  <Text className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Prioritas</Text>
                  <View className="flex-row">
                    {priorities.map((p) => (
                      <TouchableOpacity 
                        key={p.value} onPress={() => setNewTaskPriority(p.value as any)}
                        className={`px-3 py-1.5 rounded-lg border mr-1.5 ${newTaskPriority === p.value ? p.color : "bg-white border-slate-200"}`}
                      >
                        <Text className={`text-xs font-bold ${newTaskPriority === p.value ? "" : "text-slate-500"}`}>{p.label}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View className="flex-1 ml-2 items-start">
                  <Text className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Batas Waktu</Text>
                  <TouchableOpacity 
                    onPress={() => { setHasDueDate(true); setShowDatePicker(true); }}
                    className={`flex-row items-center px-3 py-1.5 rounded-lg border ${hasDueDate ? "bg-indigo-50 border-indigo-200" : "bg-white border-slate-200"}`}
                  >
                    <Feather name="calendar" size={14} color={hasDueDate ? "#4f46e5" : "#64748b"} />
                    <Text className="ml-2 text-xs font-medium text-slate-600">
                      {hasDueDate ? dueDate.toLocaleDateString("id-ID", { day: 'numeric', month: 'short' }) : "Atur"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity onPress={addTask} className="bg-indigo-600 rounded-xl py-4 items-center shadow-lg shadow-indigo-600/30 mb-2">
                <Text className="text-white font-bold text-lg">Simpan Tugas</Text>
              </TouchableOpacity>

            </ScrollView>

          </View>
        </KeyboardAvoidingView>
      </Modal>

      {showDatePicker && Platform.OS !== 'web' && (
        <DateTimePicker
          value={dueDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) setDueDate(selectedDate);
            if (event.type === 'dismissed') setHasDueDate(false);
          }}
        />
      )}
    </View>
  );
}