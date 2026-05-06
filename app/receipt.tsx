import { Ionicons } from "@expo/vector-icons";
import { Stack, router } from "expo-router";
import { useMemo, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import QuickAddGrid from "@/components/QuickAddGrid";
import ReceiptView from "@/components/ReceiptView";
import { formatAmount } from "@/lib/format";
import { setPendingReceiptAmount } from "@/lib/storage";
import { ReceiptItem } from "@/lib/types";
import { isPositiveCents, sanitizeOptionalText } from "@/lib/validation";

export default function ReceiptSimulatorScreen() {
    const navigation = useNavigation();
    const [items, setItems] = useState<ReceiptItem[]>([]);
    const [currentCents, setCurrentCents] = useState(0);
    const [description, setDescription] = useState("");

    const totalCents = useMemo(
        () => items.reduce((sum, item) => sum + item.valueCents, 0),
        [items],
    );

    const addRow = () => {
        if (!isPositiveCents(currentCents)) return;

        const trimmed = sanitizeOptionalText(description);
        const nextName =
            trimmed.length > 0 ? trimmed : `Riga ${items.length + 1}`;

        setItems((prev) => [
            ...prev,
            {
                id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
                name: nextName,
                valueCents: currentCents,
            },
        ]);
        setCurrentCents(0);
        setDescription("");
    };

    const confirmTotal = async () => {
        try {
            await setPendingReceiptAmount(totalCents);
            if (navigation.canGoBack()) {
                navigation.goBack();
                return;
            }
            router.replace("/");
        } catch {
            Alert.alert("Errore", "Impossibile confermare il totale.");
        }
    };

    return (
        <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
        >
            <Stack.Screen
                options={{
                    title: "Simula scontrino",
                    headerBackVisible: false,
                    headerTitle: () => (
                        <Text style={styles.headerTitle}>Simula scontrino</Text>
                    ),
                    headerLeft: () => (
                        <Pressable
                            onPress={() => {
                                if (navigation.canGoBack()) {
                                    navigation.goBack();
                                    return;
                                }
                                router.replace("/");
                            }}
                            hitSlop={8}
                            style={styles.backButton}
                            accessibilityRole="button"
                            accessibilityLabel="Torna alla schermata principale"
                        >
                            <Ionicons
                                name="arrow-back-outline"
                                size={24}
                                color="#1C1C1E"
                            />
                        </Pressable>
                    ),
                }}
            />

            <View style={styles.inputArea}>
                <View style={styles.inputHeader}>
                    <Text style={styles.currentLabel}>
                        Importo riga corrente
                    </Text>
                    <Pressable
                        onPress={() => setCurrentCents(0)}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel="Azzera importo riga corrente"
                    >
                        <Ionicons
                            name="trash-outline"
                            size={18}
                            color="#8E8E93"
                        />
                    </Pressable>
                </View>
                <Text style={styles.currentAmount}>
                    {formatAmount(currentCents)}
                </Text>

                <QuickAddGrid
                    onAddCents={(cents) =>
                        setCurrentCents((current) => current + cents)
                    }
                />

                <TextInput
                    style={styles.input}
                    placeholder="Descrizione"
                    placeholderTextColor="#8E8E93"
                    value={description}
                    onChangeText={setDescription}
                    autoCapitalize="sentences"
                    maxLength={80}
                    accessibilityLabel="Descrizione riga"
                />

                <Pressable
                    style={styles.addRowBtn}
                    onPress={addRow}
                    accessibilityRole="button"
                    accessibilityLabel="Aggiungi riga allo scontrino"
                >
                    <Text style={styles.addRowText}>AGGIUNGI RIGA</Text>
                </Pressable>

                <Pressable
                    style={[
                        styles.confirmBtn,
                        totalCents === 0 && styles.disabledBtn,
                    ]}
                    onPress={confirmTotal}
                    disabled={totalCents === 0}
                    accessibilityRole="button"
                    accessibilityLabel="Conferma totale scontrino"
                >
                    <Text style={styles.confirmText}>CONFERMA TOTALE</Text>
                </Pressable>
            </View>

            <View style={styles.receiptCard}>
                <View style={styles.receiptHeader}>
                    <Text style={styles.receiptTitle}>Scontrino</Text>
                    <Pressable
                        onPress={() => setItems([])}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel="Svuota tutte le righe"
                    >
                        <Ionicons
                            name="trash-outline"
                            size={18}
                            color="#8E8E93"
                        />
                    </Pressable>
                </View>

                <ReceiptView
                    items={items}
                    totalCents={totalCents}
                    onDeleteItem={(id) =>
                        setItems((prev) =>
                            prev.filter((item) => item.id !== id),
                        )
                    }
                />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: "#F2F2F7",
    },
    content: {
        paddingHorizontal: 30,
        paddingVertical: 16,
        gap: 14,
    },
    headerTitle: {
        fontFamily: "Upheaval",
        fontSize: 28,
        color: "#1C1C1E",
        letterSpacing: 0.2,
    },
    backButton: {
        paddingRight: 6,
    },
    receiptCard: {
        backgroundColor: "#fff",
        borderRadius: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
        elevation: 2,
    },
    receiptHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingTop: 14,
    },
    receiptTitle: {
        color: "#8E8E93",
        fontSize: 13,
        fontWeight: "700",
        textTransform: "uppercase",
        letterSpacing: 0.4,
    },
    inputArea: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
    },
    inputHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    currentLabel: {
        color: "#8E8E93",
        fontSize: 13,
        fontWeight: "600",
    },
    currentAmount: {
        color: "#1C1C1E",
        fontSize: 44,
        fontWeight: "700",
        textAlign: "center",
        marginVertical: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: "#D1D1D6",
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        color: "#1C1C1E",
        fontSize: 15,
        marginTop: 10,
        marginBottom: 12,
    },
    addRowBtn: {
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#E63946",
        borderRadius: 12,
        paddingVertical: 14,
        marginBottom: 10,
    },
    addRowText: {
        color: "#fff",
        fontSize: 15,
        fontWeight: "800",
        letterSpacing: 0.7,
    },
    confirmBtn: {
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#1C1C1E",
        borderRadius: 12,
        paddingVertical: 14,
    },
    confirmText: {
        color: "#fff",
        fontSize: 15,
        fontWeight: "800",
        letterSpacing: 0.6,
    },
    disabledBtn: {
        opacity: 0.5,
    },
});
