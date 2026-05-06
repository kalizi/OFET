import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
    Alert,
    FlatList,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import Select from "@/components/Select";
import { runWithAlertError } from "@/lib/async";
import { formatAmount } from "@/lib/format";
import { deleteExpense, getExpenses, getSettings } from "@/lib/storage";
import { AppSettings, Expense, TimePeriod } from "@/lib/types";

const PERIOD_LABELS: Record<TimePeriod, string> = {
    today: "Oggi",
    week: "Settimana",
    month: "Mese",
    all: "Tutto",
};

const PERIODS: TimePeriod[] = ["today", "week", "month", "all"];

function periodStart(period: TimePeriod): Date | null {
    const now = new Date();
    if (period === "today") {
        return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    }
    if (period === "week") {
        const d = new Date(now);
        d.setDate(d.getDate() - 6);
        d.setHours(0, 0, 0, 0);
        return d;
    }
    if (period === "month") {
        return new Date(now.getFullYear(), now.getMonth(), 1);
    }
    return null;
}

const DEFAULT_SETTINGS: AppSettings = { categories: [], stores: [] };

export default function HistoryScreen() {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
    const [period, setPeriod] = useState<TimePeriod>("all");
    const [filterCategory, setFilterCategory] = useState("");
    const [filterStore, setFilterStore] = useState("");

    useFocusEffect(
        useCallback(() => {
            runWithAlertError(
                async () => {
                    const [loadedExpenses, loadedSettings] = await Promise.all([
                        getExpenses(),
                        getSettings(),
                    ]);
                    setExpenses(loadedExpenses);
                    setSettings(loadedSettings);
                },
                () => {
                    Alert.alert("Errore", "Impossibile caricare lo storico.");
                },
            );
        }, []),
    );

    const filtered = useMemo(() => {
        const start = periodStart(period);
        return expenses.filter((e) => {
            if (start && new Date(e.createdAt) < start) return false;
            if (filterCategory && e.category !== filterCategory) return false;
            if (filterStore && e.store !== filterStore) return false;
            return true;
        });
    }, [expenses, period, filterCategory, filterStore]);

    const total = useMemo(
        () => filtered.reduce((sum, e) => sum + e.amountCents, 0),
        [filtered],
    );

    const handleDelete = (id: string) => {
        Alert.alert("Elimina spesa", "Sei sicuro?", [
            { text: "Annulla", style: "cancel" },
            {
                text: "Elimina",
                style: "destructive",
                onPress: async () => {
                    await deleteExpense(id);
                    setExpenses((prev) => prev.filter((e) => e.id !== id));
                },
            },
        ]);
    };

    const formatDate = (iso: string) => {
        const d = new Date(iso);
        return d.toLocaleDateString("it-IT", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <View style={styles.container}>
            {/* Filter bar */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.periodBar}
                contentContainerStyle={styles.periodBarContent}
            >
                {PERIODS.map((p) => (
                    <Pressable
                        key={p}
                        style={[
                            styles.periodChip,
                            period === p && styles.periodChipActive,
                        ]}
                        onPress={() => setPeriod(p)}
                        accessibilityRole="button"
                        accessibilityLabel={`Filtra periodo ${PERIOD_LABELS[p]}`}
                    >
                        <Text
                            style={[
                                styles.periodChipText,
                                period === p && styles.periodChipTextActive,
                            ]}
                        >
                            {PERIOD_LABELS[p]}
                        </Text>
                    </Pressable>
                ))}
            </ScrollView>

            {/* Category / Store dropdowns */}
            <View style={styles.filterRow}>
                <View style={styles.filterCol}>
                    <Select
                        value={filterCategory}
                        options={settings.categories}
                        placeholder="Categoria"
                        onChange={(v) =>
                            setFilterCategory((prev) => (prev === v ? "" : v))
                        }
                    />
                </View>
                <View style={styles.filterSpacer} />
                <View style={styles.filterCol}>
                    <Select
                        value={filterStore}
                        options={settings.stores}
                        placeholder="Store"
                        onChange={(v) =>
                            setFilterStore((prev) => (prev === v ? "" : v))
                        }
                    />
                </View>
            </View>

            {/* Total */}
            <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>{filtered.length} spese</Text>
                <Text style={styles.totalAmount}>{formatAmount(total)}</Text>
            </View>

            {/* List */}
            <FlatList
                data={filtered}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <Text style={styles.empty}>Nessuna spesa trovata.</Text>
                }
                renderItem={({ item }) => (
                    <View style={styles.item}>
                        <View style={styles.itemLeft}>
                            <Text style={styles.itemAmount}>
                                {formatAmount(item.amountCents)}
                            </Text>
                            <Text style={styles.itemDate}>
                                {formatDate(item.createdAt)}
                            </Text>
                            {(item.category || item.store || item.name) && (
                                <Text style={styles.itemMeta} numberOfLines={1}>
                                    {[item.category, item.store, item.name]
                                        .filter(Boolean)
                                        .join(" · ")}
                                </Text>
                            )}
                        </View>
                        <TouchableOpacity
                            onPress={() => handleDelete(item.id)}
                            style={styles.deleteBtn}
                            accessibilityRole="button"
                            accessibilityLabel="Elimina spesa"
                        >
                            <Ionicons
                                name="trash-outline"
                                size={18}
                                color="#AEAEB2"
                            />
                        </TouchableOpacity>
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F2F2F7",
    },
    periodBar: {
        flexGrow: 0,
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#F2F2F7",
    },
    periodBarContent: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        gap: 8,
    },
    periodChip: {
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: "#F2F2F7",
    },
    periodChipActive: {
        backgroundColor: "#1C1C1E",
    },
    periodChipText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#1C1C1E",
    },
    periodChipTextActive: {
        color: "#fff",
    },
    filterRow: {
        flexDirection: "row",
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 4,
    },
    filterCol: {
        flex: 1,
    },
    filterSpacer: {
        width: 12,
    },
    totalRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    totalLabel: {
        fontSize: 13,
        color: "#AEAEB2",
        fontWeight: "600",
    },
    totalAmount: {
        fontSize: 20,
        fontWeight: "700",
        color: "#1C1C1E",
    },
    list: {
        paddingHorizontal: 16,
        paddingBottom: 40,
        gap: 8,
    },
    empty: {
        textAlign: "center",
        color: "#AEAEB2",
        marginTop: 40,
        fontSize: 15,
    },
    item: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 3,
        elevation: 1,
    },
    itemLeft: {
        flex: 1,
    },
    itemAmount: {
        fontSize: 20,
        fontWeight: "700",
        color: "#1C1C1E",
    },
    itemDate: {
        fontSize: 12,
        color: "#AEAEB2",
        marginTop: 2,
    },
    itemMeta: {
        fontSize: 12,
        color: "#40916C",
        marginTop: 4,
        fontWeight: "500",
    },
    deleteBtn: {
        padding: 8,
    },
});
