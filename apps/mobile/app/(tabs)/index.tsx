// File: apps/mobile/app/(tabs)/index.tsx
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Platform, Modal, TextInput, KeyboardAvoidingView, RefreshControl } from "react-native";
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
  user_id?: string; // Tambahan field user_id
};

export default function TaskScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userId, setUserId] = useState<string | null>(null); // State untuk simpan ID User

  const [isCreateModalVisible, setCreateModalVisible] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState("Pribadi");
  const [newTaskPriority, setNewTaskPriority] = useState<'high' | 'medium' | 'low'>("medium");
  const [newDueDate, setNewDueDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [hasDueDate, setHasDueDate] = useState(false);

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isDetailModalVisible, setDetailModalVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [taskToDeleteId, setTaskToDeleteId] = useState<string | null>(null);

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return date.toLocaleDateString("id-ID", {
      day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
    }).replace(".", ":");
  };

  // AMBIL ID USER SAAT INI
  const fetchUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) setUserId(user.id);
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

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchTasks();
    setRefreshing(false);
  };

  const toggleTaskCompletion = async (task: Task) => {
    setTasks(currentTasks => currentTasks.map(t => t.id === task.id ? { ...t, is_completed: !task.is_completed } : t));
    const { error } = await supabase.from('tasks').update({ is_completed: !task.is_completed }).eq('id', task.id);
    if (error) fetchTasks(); 
  };

  // UPDATE: Kirim user_id ke Supabase
  const addTask = async () => {
    if (!newTaskTitle.trim() || !userId) return; // Pastikan user_id ada

    const newTaskData = {
      title: newTaskTitle,
      description: newTaskDesc.trim() ? newTaskDesc : null,
      category: newTaskCategory,
      priority: newTaskPriority,
      due_date: hasDueDate ? newDueDate.toISOString() : null,
      user_id: userId, // Sertakan ID user pembuat tugas
    };

    const temporaryId = Math.random().toString();
    setTasks([{ ...newTaskData, id: temporaryId, is_completed: false } as Task, ...tasks]);
    setCreateModalVisible(false);
    
    setNewTaskTitle(""); setNewTaskDesc(""); setNewTaskCategory("Pribadi"); setNewTaskPriority("medium"); setHasDueDate(false);

    const { data, error } = await supabase.from('tasks').insert([newTaskData]).select();
    if (error) {
      console.error("Gagal tambah tugas:", error.message);
      fetchTasks();
    }
    else if (data) setTasks(currentTasks => currentTasks.map(t => t.id === temporaryId ? data[0] : t));
  };

  const updateTask = async () => {
    if (!selectedTask || !selectedTask.title.trim()) return;

    setTasks(currentTasks => currentTasks.map(t => t.id === selectedTask.id ? selectedTask : t));
    setDetailModalVisible(false);
    setIsEditMode(false);

    const { error } = await supabase
      .from('tasks')
      .update({
        title: selectedTask.title,
        description: selectedTask.description,
        category: selectedTask.category,
        priority: selectedTask.priority,
        due_date: selectedTask.due_date,
      })
      .eq('id', selectedTask.id);

    if (error) fetchTasks();
  };

  const deleteTask = async () => {
    if (!taskToDeleteId) return;
    const id = taskToDeleteId;
    setTasks(currentTasks => currentTasks.filter(t => t.id !== id));
    setDeleteModalVisible(false);
    setDetailModalVisible(false);
    setTaskToDeleteId(null);

    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) fetchTasks();
  };

  const openDeleteConfirmation = (id: string) => {
    setTaskToDeleteId(id);
    setDeleteModalVisible(true);
  };

  const renderRightActions = (id: string) => (
    <TouchableOpacity onPress={() => openDeleteConfirmation(id)} className="bg-red-500 justify-center items-center" style={{ width: 80 }}>
      <Feather name="trash-2" size={24} color="white" />
    </TouchableOpacity>
  );

  const openTaskDetail = (task: Task) => {
    setSelectedTask(task);
    setIsEditMode(false);
    setDetailModalVisible(true);
  };

  useEffect(() => { 
    fetchUser().then(() => fetchTasks()); 
  }, []);

  const categories = ["Kerja", "Kampus", "Konten", "Pribadi"];
  const priorities = [{ label: "High", value: "high", color: "bg-red-100 text-red-600 border-red-200" }, { label: "Med", value: "medium", color: "bg-orange-100 text-orange-600 border-orange-200" }, { label: "Low", value: "low", color: "bg-emerald-100 text-emerald-600 border-emerald-200" }];

  return (
    <View className="flex-1 bg-slate-50">
      <ScrollView 
        className="flex-1 px-4 pt-4"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#4f46e5"]} tintColor={"#4f46e5"} />}
      >
        <View className="bg-white rounded-2xl overflow-hidden border border-slate-200/60 shadow-sm mb-24">
          {loading ? (
            <View className="p-12 items-center justify-center"><ActivityIndicator size="large" color="#4f46e5" /></View>
          ) : tasks.length === 0 ? (
            <View className="p-12 items-center justify-center"><Text className="text-slate-400 font-medium">Belum ada tugas, tambahkan sekarang!</Text></View>
          ) : (
            tasks.map((task, index) => (
              <View key={task.id} className="bg-white">
                <Swipeable renderRightActions={() => renderRightActions(task.id)}>
                  <TouchableOpacity activeOpacity={0.6} onPress={() => openTaskDetail(task)} className="flex-row items-start p-5 bg-white">
                    <TouchableOpacity onPress={() => toggleTaskCompletion(task)} className={`w-6 h-6 rounded-full border-2 mr-4 items-center justify-center mt-0.5 ${task.is_completed ? "bg-indigo-500 border-indigo-500" : "border-slate-300"}`}>
                      {task.is_completed && <Feather name="check" size={14} color="white" />}
                    </TouchableOpacity>
                    <View className="flex-1 flex-col">
                      <View className="flex-row items-start justify-between">
                        <Text numberOfLines={1} className={`text-[17px] flex-1 pr-2 ${task.is_completed ? "text-slate-400 line-through font-normal" : "text-slate-800 font-semibold"}`}>{task.title}</Text>
                        {!task.is_completed && (
                          <View className={`px-2 py-0.5 rounded-full mt-0.5 ${task.priority === "high" ? "bg-red-100" : task.priority === "medium" ? "bg-orange-100" : "bg-emerald-100"}`}>
                            <Text className={`text-[10px] font-extrabold tracking-wider ${task.priority === "high" ? "text-red-600" : task.priority === "medium" ? "text-orange-600" : "text-emerald-600"}`}>{task.priority.toUpperCase()}</Text>
                          </View>
                        )}
                      </View>
                      {task.description && <Text numberOfLines={1} className={`text-sm mt-1.5 ${task.is_completed ? "text-slate-300" : "text-slate-500"}`}>{task.description}</Text>}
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
                  </TouchableOpacity>
                </Swipeable>
                {index < tasks.length - 1 && <View className="h-[1px] bg-slate-100 ml-14" />}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <TouchableOpacity onPress={() => setCreateModalVisible(true)} className="absolute bottom-6 right-6 w-14 h-14 bg-indigo-600 rounded-full items-center justify-center shadow-lg shadow-indigo-600/50"><Feather name="plus" size={30} color="white" /></TouchableOpacity>

      <Modal visible={isCreateModalVisible} animationType="slide" transparent={true} onRequestClose={() => setCreateModalVisible(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1 justify-end bg-black/40">
          <View className="bg-white rounded-t-3xl p-6 pb-8 shadow-xl max-h-[85%] flex-shrink w-full">
            <View className="flex-row justify-between items-center mb-5">
              <Text className="text-xl font-bold text-slate-800">Tugas Baru</Text>
              <TouchableOpacity onPress={() => setCreateModalVisible(false)} className="p-2 bg-slate-100 rounded-full"><Feather name="x" size={20} color="#64748b" /></TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} className="w-full">
              <TextInput className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 mb-4 text-slate-800 font-medium text-base" placeholder="Apa yang ingin kamu kerjakan?" placeholderTextColor="#94a3b8" value={newTaskTitle} onChangeText={setNewTaskTitle} autoFocus={true} />
              <TextInput className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 mb-5 text-slate-800 text-sm h-24" placeholder="Tambahkan rincian deskripsi (opsional)..." placeholderTextColor="#94a3b8" value={newTaskDesc} onChangeText={setNewTaskDesc} multiline={true} textAlignVertical="top" />
              <Text className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Kategori</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-5 flex-row">
                {categories.map((cat) => (
                  <TouchableOpacity key={cat} onPress={() => setNewTaskCategory(cat)} className={`px-4 py-2 rounded-full border mr-2 ${newTaskCategory === cat ? "bg-indigo-600 border-indigo-600" : "bg-white border-slate-300"}`}><Text className={`font-medium ${newTaskCategory === cat ? "text-white" : "text-slate-600"}`}>{cat}</Text></TouchableOpacity>
                ))}
              </ScrollView>
              <View className="flex-row justify-between mb-6">
                <View className="flex-1 mr-2">
                  <Text className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Prioritas</Text>
                  <View className="flex-row">
                    {priorities.map((p) => (
                      <TouchableOpacity key={p.value} onPress={() => setNewTaskPriority(p.value as any)} className={`px-3 py-1.5 rounded-lg border mr-1.5 ${newTaskPriority === p.value ? p.color : "bg-white border-slate-200"}`}><Text className={`text-xs font-bold ${newTaskPriority === p.value ? "" : "text-slate-500"}`}>{p.label}</Text></TouchableOpacity>
                    ))}
                  </View>
                </View>
                <View className="flex-1 ml-2 items-start">
                  <Text className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Batas Waktu</Text>
                  <TouchableOpacity onPress={() => { setHasDueDate(true); setShowDatePicker(true); }} className={`flex-row items-center px-3 py-1.5 rounded-lg border ${hasDueDate ? "bg-indigo-50 border-indigo-200" : "bg-white border-slate-200"}`}>
                    <Feather name="calendar" size={14} color={hasDueDate ? "#4f46e5" : "#64748b"} /><Text className="ml-2 text-xs font-medium text-slate-600">{hasDueDate ? newDueDate.toLocaleDateString("id-ID", { day: 'numeric', month: 'short' }) : "Atur"}</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <TouchableOpacity onPress={addTask} className="bg-indigo-600 rounded-xl py-4 items-center shadow-lg shadow-indigo-600/30 mb-2"><Text className="text-white font-bold text-lg">Simpan Utama</Text></TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={isDetailModalVisible} animationType="slide" transparent={true} onRequestClose={() => setDetailModalVisible(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1 justify-end bg-black/40">
          <View className="bg-white rounded-t-3xl p-6 pb-8 shadow-xl max-h-[85%] flex-shrink w-full">
            <View className="flex-row justify-between items-center mb-5">
              <Text className="text-xl font-bold text-slate-800">{isEditMode ? "Edit Tugas" : "Rincian Tugas"}</Text>
              <View className="flex-row items-center space-x-2">
                {!isEditMode && selectedTask && (
                  <TouchableOpacity onPress={() => openDeleteConfirmation(selectedTask.id)} className="p-2 bg-red-50 rounded-full mr-2"><Feather name="trash-2" size={18} color="#ef4444" /></TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => setDetailModalVisible(false)} className="p-2 bg-slate-100 rounded-full"><Feather name="x" size={20} color="#64748b" /></TouchableOpacity>
              </View>
            </View>

            {selectedTask && (
              <ScrollView showsVerticalScrollIndicator={false} className="w-full">
                {isEditMode ? (
                  <View>
                    <TextInput className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 mb-4 text-slate-800 font-medium text-base" value={selectedTask.title} onChangeText={(text) => setSelectedTask({...selectedTask, title: text})} />
                    <TextInput className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 mb-5 text-slate-800 text-sm h-32" value={selectedTask.description || ""} onChangeText={(text) => setSelectedTask({...selectedTask, description: text || null})} multiline={true} textAlignVertical="top" placeholder="Rincian deskripsi..." />
                    
                    <Text className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Kategori</Text>
                    <View className="flex-row flex-wrap mb-4">
                      {categories.map((cat) => (
                        <TouchableOpacity key={cat} onPress={() => setSelectedTask({...selectedTask, category: cat})} className={`px-4 py-2 rounded-full border mr-2 mb-2 ${selectedTask.category === cat ? "bg-indigo-600 border-indigo-600" : "bg-white border-slate-300"}`}><Text className={`font-medium ${selectedTask.category === cat ? "text-white" : "text-slate-600"}`}>{cat}</Text></TouchableOpacity>
                      ))}
                    </View>

                    <Text className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Prioritas</Text>
                    <View className="flex-row mb-6">
                      {priorities.map((p) => (
                        <TouchableOpacity key={p.value} onPress={() => setSelectedTask({...selectedTask, priority: p.value as any})} className={`px-3 py-1.5 rounded-lg border mr-2 ${selectedTask.priority === p.value ? p.color : "bg-white border-slate-200"}`}><Text className={`text-xs font-bold ${selectedTask.priority === p.value ? "" : "text-slate-500"}`}>{p.label}</Text></TouchableOpacity>
                      ))}
                    </View>

                    <TouchableOpacity onPress={updateTask} className="bg-indigo-600 rounded-xl py-4 items-center shadow-lg shadow-indigo-600/30 mb-2"><Text className="text-white font-bold text-base">Simpan Perubahan</Text></TouchableOpacity>
                  </View>
                ) : (
                  <View className="space-y-4">
                    <Text className="text-lg font-bold text-slate-800 leading-snug">{selectedTask.title}</Text>
                    <View className="bg-slate-50 p-4 rounded-xl border border-slate-100 my-3">
                      <Text className="text-slate-600 text-base leading-relaxed">{selectedTask.description || "Tidak ada deskripsi rincian."}</Text>
                    </View>
                    <View className="flex-row items-center space-x-4 mb-6">
                      <View className="px-2.5 py-1 rounded-md bg-slate-100 flex-row items-center">
                        <Feather name="hash" size={12} color="#64748b" style={{ marginRight: 2 }} />
                        <Text className="text-xs font-bold text-slate-500 uppercase">{selectedTask.category}</Text>
                      </View>
                      <View className={`px-2.5 py-1 rounded-full ${selectedTask.priority === "high" ? "bg-red-100 text-red-600" : selectedTask.priority === "medium" ? "bg-orange-100 text-orange-600" : "bg-emerald-100 text-emerald-600"}`}>
                        <Text className="text-xs font-bold uppercase tracking-wider">{selectedTask.priority}</Text>
                      </View>
                    </View>
                    <TouchableOpacity onPress={() => setIsEditMode(true)} className="bg-slate-800 rounded-xl py-4 items-center mb-2"><Text className="text-white font-bold text-base">Edit Rincian</Text></TouchableOpacity>
                  </View>
                )}
              </ScrollView>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={isDeleteModalVisible} animationType="fade" transparent={true} onRequestClose={() => setDeleteModalVisible(false)}>
        <View className="flex-1 justify-center items-center bg-black/50 px-6">
          <View className="bg-white rounded-2xl w-full max-w-xs p-5 shadow-2xl items-center">
            <View className="w-12 h-12 bg-red-100 rounded-full items-center justify-center mb-4"><Feather name="alert-triangle" size={24} color="#ef4444" /></View>
            <Text className="text-lg font-bold text-slate-800 text-center mb-2">Hapus Tugas?</Text>
            <Text className="text-sm text-slate-500 text-center mb-6 leading-relaxed">Tindakan ini akan menghapus tugas secara permanen dari server.</Text>
            <View className="flex-row w-full space-x-3">
              <TouchableOpacity onPress={() => setDeleteModalVisible(false)} className="flex-1 bg-slate-100 py-3 rounded-xl items-center"><Text className="text-slate-600 font-semibold text-base">Batal</Text></TouchableOpacity>
              <TouchableOpacity onPress={deleteTask} className="flex-1 bg-red-500 py-3 rounded-xl items-center shadow-md shadow-red-500/20"><Text className="text-white font-semibold text-base">Hapus</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {showDatePicker && Platform.OS !== 'web' && (
        <DateTimePicker value={newDueDate} mode="date" display="default" onChange={(event, selectedDate) => { setShowDatePicker(false); if (selectedDate) setNewDueDate(selectedDate); if (event.type === 'dismissed') setHasDueDate(false); }} />
      )}
    </View>
  );
}