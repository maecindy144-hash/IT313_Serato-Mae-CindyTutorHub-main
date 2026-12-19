import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SessionCard } from '@/components/SessionCard';
import { useSessions } from '@/hooks/useSessions';
import { FilterCategory, useFilterStore } from '@/store/useFilterStore';
import { filterSessions } from '@/utils/filterSessions';
import type { MainTabParamList, RootStackParamList } from '@/types/navigation';

const CATEGORIES: FilterCategory[] = [
  'All',
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Sessions'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function SessionsScreen({ navigation }: Props) {
  const { sessions, loading, error, refetch } = useSessions();
  const query = useFilterStore((s) => s.query);
  const category = useFilterStore((s) => s.category);
  const setQuery = useFilterStore((s) => s.setQuery);
  const setCategory = useFilterStore((s) => s.setCategory);
  const clearFilters = useFilterStore((s) => s.clearFilters);
  const [refreshing, setRefreshing] = useState(false);

  const visibleSessions = filterSessions(sessions, query, category);
  const hasActiveFilter = query.trim().length > 0 || category !== 'All';

  useEffect(() => {
    navigation.setOptions({
      headerRight: () =>
        hasActiveFilter ? (
          <Pressable onPress={clearFilters} style={styles.headerAction}>
            <Text style={styles.headerActionText}>Clear</Text>
          </Pressable>
        ) : null,
    });
  }, [navigation, hasActiveFilter, clearFilters]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (loading && sessions.length === 0) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#1E1B4B" />
      </SafeAreaView>
    );
  }

  if (error && sessions.length === 0) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.emptyText}>{error}</Text>
        <Pressable style={styles.retryButton} onPress={() => void refetch()}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.controls}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search subject or tutor"
          placeholderTextColor="#94A3B8"
          style={styles.searchInput}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORIES.map((item) => {
            const active = category === item;
            return (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={visibleSessions}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        refreshing={refreshing}
        onRefresh={() => void handleRefresh()}
        ListHeaderComponent={
          <Text style={styles.countText}>
            {visibleSessions.length} sessions this week
          </Text>
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>No sessions match your search.</Text>
        }
        renderItem={({ item }) => (
          <SessionCard
            session={item}
            onPress={(sessionId) =>
              navigation.navigate('SessionDetails', { sessionId })
            }
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 12,
  },
  headerAction: { paddingHorizontal: 12, paddingVertical: 4 },
  headerActionText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
  controls: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6, gap: 10 },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#0F172A',
  },
  chipsRow: { gap: 8, paddingVertical: 2 },
  chip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  chipActive: { backgroundColor: '#1E1B4B', borderColor: '#1E1B4B' },
  chipText: { fontSize: 13, fontWeight: '600', color: '#334155' },
  chipTextActive: { color: '#FFFFFF' },
  listContent: { padding: 16, paddingTop: 8 },
  countText: { fontSize: 13, color: '#64748B', marginBottom: 12 },
  emptyText: { textAlign: 'center', color: '#64748B', marginTop: 32 },
  retryButton: {
    backgroundColor: '#1E1B4B',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: { color: '#FFFFFF', fontWeight: '600' },
});