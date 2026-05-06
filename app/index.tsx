import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DetailsSection from "@/components/DetailsSection";
import QuickAddGrid from "@/components/QuickAddGrid";
import { formatAmount } from "@/lib/format";
import { runWithAlertError } from "@/lib/async";
import {
    consumePendingReceiptAmount,
    getSettings,
    saveExpense,
} from "@/lib/storage";
import { AppSettings } from "@/lib/types";
import { sanitizeOptionalText } from "@/lib/validation";

const DEFAULT_SETTINGS: AppSettings = { categories: [], stores: [] };

export default function NewExpenseScreen() {
    const [amountCents, setAmountCents] = useState(0);
    const [category, setCategory] = useState("");
    const [store, setStore] = useState("");
    const [name, setName] = useState("");
    const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
    const [saved, setSaved] = useState(false);
    const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useFocusEffect(
        useCallback(() => {
            const load = async () => {
                await runWithAlertError(
                    async () => {
                        const [loadedSettings, pendingReceiptTotal] =
                            await Promise.all([
                                getSettings(),
                                consumePendingReceiptAmount(),
                            ]);

                        setSettings(loadedSettings);
                        if (pendingReceiptTotal !== null) {
                            setAmountCents(pendingReceiptTotal);
                        }
                    },
                    () => {
                        Alert.alert(
                            "Errore",
                            "Impossibile caricare i dati salvati.",
                        );
                    },
                );
            };

            load();
        }, []),
    );

    const reset = () => {
        setAmountCents(0);
        setCategory("");
        setStore("");
        setName("");
    };

    const handleSave = async () => {
        if (amountCents === 0) {
            Alert.alert(
                "Importo mancante",
                "Aggiungi un importo prima di registrare.",
            );
            return;
        }
        try {
            await saveExpense({
                id: Date.now().toString(),
                amountCents,
                category: sanitizeOptionalText(category),
                store: sanitizeOptionalText(store),
                name: sanitizeOptionalText(name),
                createdAt: new Date().toISOString(),
            });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setSaved(true);
            if (savedTimer.current) clearTimeout(savedTimer.current);
            savedTimer.current = setTimeout(() => setSaved(false), 1500);
            reset();
        } catch {
            Alert.alert("Errore", "Salvataggio non riuscito. Riprova.");
        }
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.appTitle}>OFET</Text>
                        <Text style={styles.appSubtitle}>
                            Open Fast Expense Tracker
                        </Text>
                    </View>
                    <View style={styles.headerIcons}>
                        <TouchableOpacity
                            onPress={() => router.push("/history")}
                            style={styles.iconBtn}
                            accessibilityRole="button"
                            accessibilityLabel="Apri storico spese"
                        >
                            <Ionicons
                                name="time-outline"
                                size={24}
                                color="#1C1C1E"
                            />
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => router.push("/settings")}
                            style={styles.iconBtn}
                            accessibilityRole="button"
                            accessibilityLabel="Apri impostazioni"
                        >
                            <Ionicons
                                name="settings-outline"
                                size={24}
                                color="#1C1C1E"
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Expense card */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>Nuova spesa</Text>
                        <TouchableOpacity
                            onPress={reset}
                            accessibilityRole="button"
                            accessibilityLabel="Azzera importo e dettagli"
                        >
                            <Ionicons
                                name="trash-outline"
                                size={20}
                                color="#AEAEB2"
                            />
                        </TouchableOpacity>
                    </View>

                    {/* Amount display */}
                    <Text style={styles.amount}>
                        {formatAmount(amountCents)}
                    </Text>

                    <QuickAddGrid
                        onAddCents={(cents) =>
                            setAmountCents((current) => current + cents)
                        }
                    />

                    <DetailsSection
                        category={category}
                        store={store}
                        name={name}
                        categories={settings.categories}
                        stores={settings.stores}
                        onChangeCategory={setCategory}
                        onChangeStore={setStore}
                        onChangeName={setName}
                    />
                </View>

                {/* Save button */}
                <Pressable
                    style={({ pressed }) => [
                        styles.saveBtn,
                        saved && styles.saveBtnSuccess,
                        pressed && !saved && styles.saveBtnPressed,
                    ]}
                    onPress={handleSave}
                    disabled={saved}
                    accessibilityRole="button"
                    accessibilityLabel={
                        saved ? "Spesa salvata" : "Registra spesa"
                    }
                >
                    <Ionicons
                        name={
                            saved
                                ? "checkmark-circle-outline"
                                : "receipt-outline"
                        }
                        size={20}
                        color="#fff"
                        style={styles.saveBtnIcon}
                    />
                    <Text style={styles.saveBtnText}>
                        {saved ? "SALVATO" : "REGISTRA"}
                    </Text>
                </Pressable>

                <Pressable
                    style={({ pressed }) => [
                        styles.secondaryBtn,
                        pressed && styles.secondaryBtnPressed,
                    ]}
                    onPress={() => router.push("/receipt")}
                    accessibilityRole="button"
                    accessibilityLabel="Apri simulatore scontrino"
                >
                    <Text style={styles.secondaryBtnText}>
                        Simula scontrino
                    </Text>
                </Pressable>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#F2F2F7",
    },
    scroll: {
        flex: 1,
        backgroundColor: "#F2F2F7",
    },
    container: {
        padding: 20,
        paddingTop: 16,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 20,
    },
    appTitle: {
        fontFamily: "Upheaval",
        fontSize: 32,
        color: "#1C1C1E",
        letterSpacing: 0,
    },
    appSubtitle: {
        marginTop: -4,
        fontSize: 12,
        color: "#8E8E93",
        fontWeight: "600",
        letterSpacing: 0.2,
    },
    headerIcons: {
        flexDirection: "row",
        gap: 4,
    },
    iconBtn: {
        padding: 6,
    },
    card: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
    },
    cardTitle: {
        fontSize: 13,
        fontWeight: "700",
        color: "#AEAEB2",
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    amount: {
        fontSize: 52,
        fontWeight: "700",
        color: "#1C1C1E",
        textAlign: "center",
        marginVertical: 16,
        letterSpacing: 0,
    },
    saveBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#E63946",
        borderRadius: 14,
        paddingVertical: 16,
        marginTop: 20,
        shadowColor: "#E63946",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    saveBtnPressed: {
        opacity: 0.85,
    },
    saveBtnSuccess: {
        backgroundColor: "#40916C",
        shadowColor: "#40916C",
    },
    saveBtnIcon: {
        marginRight: 8,
    },
    saveBtnText: {
        fontSize: 16,
        fontWeight: "800",
        color: "#fff",
        letterSpacing: 1,
    },
    secondaryBtn: {
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#F2F2F7",
        borderRadius: 14,
        paddingVertical: 14,
        marginTop: 10,
        borderWidth: 1,
        borderColor: "#E0E0E0",
    },
    secondaryBtnPressed: {
        opacity: 0.8,
    },
    secondaryBtnText: {
        color: "#1C1C1E",
        fontSize: 15,
        fontWeight: "700",
    },
});
