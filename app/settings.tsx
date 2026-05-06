import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { runWithAlertError } from "@/lib/async";
import { getSettings, saveSettings } from "@/lib/storage";
import { AppSettings } from "@/lib/types";
import { normalizeText, sanitizeOptionalText } from "@/lib/validation";

const DEFAULT_SETTINGS: AppSettings = { categories: [], stores: [] };

type ListKey = keyof AppSettings;

export default function SettingsScreen() {
    const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
    const [newCategory, setNewCategory] = useState("");
    const [newStore, setNewStore] = useState("");

    useFocusEffect(
        useCallback(() => {
            runWithAlertError(
                async () => {
                    const loaded = await getSettings();
                    setSettings(loaded);
                },
                () => {
                    Alert.alert(
                        "Errore",
                        "Impossibile caricare le impostazioni.",
                    );
                },
            );
        }, []),
    );

    const updateSettings = async (
        nextSettings: AppSettings,
        onErrorMessage: string,
        onSuccess?: () => void,
    ) => {
        await runWithAlertError(
            async () => {
                setSettings(nextSettings);
                await saveSettings(nextSettings);
                onSuccess?.();
            },
            () => {
                Alert.alert("Errore", onErrorMessage);
            },
        );
    };

    const addItem = async (key: ListKey, value: string, clear: () => void) => {
        const trimmed = sanitizeOptionalText(value);
        if (!trimmed) return;
        if (
            settings[key].some(
                (item) =>
                    normalizeText(item).toLowerCase() === trimmed.toLowerCase(),
            )
        ) {
            Alert.alert("Duplicato", `"${trimmed}" è già presente.`);
            return;
        }
        const nextSettings = {
            ...settings,
            [key]: [...settings[key], trimmed],
        };
        await updateSettings(
            nextSettings,
            "Impossibile salvare le impostazioni.",
            clear,
        );
    };

    const removeItem = async (key: ListKey, item: string) => {
        const nextSettings = {
            ...settings,
            [key]: settings[key].filter((value) => value !== item),
        };
        await updateSettings(
            nextSettings,
            "Impossibile aggiornare le impostazioni.",
        );
    };

    return (
        <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <ScrollView
                style={styles.container}
                contentContainerStyle={styles.content}
            >
                <ListSection
                    title="Categorie"
                    items={settings.categories}
                    inputValue={newCategory}
                    onChangeInput={setNewCategory}
                    onAdd={() =>
                        addItem("categories", newCategory, () =>
                            setNewCategory(""),
                        )
                    }
                    onRemove={(item) => removeItem("categories", item)}
                />

                <ListSection
                    title="Store"
                    items={settings.stores}
                    inputValue={newStore}
                    onChangeInput={setNewStore}
                    onAdd={() =>
                        addItem("stores", newStore, () => setNewStore(""))
                    }
                    onRemove={(item) => removeItem("stores", item)}
                />
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

type ListSectionProps = {
    title: string;
    items: string[];
    inputValue: string;
    onChangeInput: (v: string) => void;
    onAdd: () => void;
    onRemove: (item: string) => void;
};

function ListSection({
    title,
    items,
    inputValue,
    onChangeInput,
    onAdd,
    onRemove,
}: ListSectionProps) {
    return (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <View style={styles.card}>
                {items.map((item) => (
                    <View key={item} style={styles.listItem}>
                        <Text style={styles.listItemText}>{item}</Text>
                        <TouchableOpacity
                            onPress={() => onRemove(item)}
                            style={styles.removeBtn}
                            accessibilityRole="button"
                            accessibilityLabel={`Rimuovi ${item}`}
                        >
                            <Ionicons
                                name="close-circle"
                                size={20}
                                color="#AEAEB2"
                            />
                        </TouchableOpacity>
                    </View>
                ))}
                {items.length === 0 && (
                    <Text style={styles.emptyList}>Nessun elemento.</Text>
                )}
                <View style={styles.addRow}>
                    <TextInput
                        style={styles.addInput}
                        value={inputValue}
                        onChangeText={onChangeInput}
                        placeholder={`Aggiungi ${title.toLowerCase()}...`}
                        placeholderTextColor="#AEAEB2"
                        returnKeyType="done"
                        onSubmitEditing={onAdd}
                        maxLength={80}
                        accessibilityLabel={`Nuovo elemento ${title}`}
                    />
                    <TouchableOpacity
                        style={styles.addBtn}
                        onPress={onAdd}
                        accessibilityRole="button"
                        accessibilityLabel={`Aggiungi elemento ${title}`}
                    >
                        <Ionicons name="add" size={22} color="#fff" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    container: {
        flex: 1,
        backgroundColor: "#F2F2F7",
    },
    content: {
        padding: 20,
        paddingBottom: 40,
        gap: 24,
    },
    section: {},
    sectionTitle: {
        fontSize: 12,
        fontWeight: "700",
        color: "#AEAEB2",
        textTransform: "uppercase",
        letterSpacing: 0.5,
        marginBottom: 8,
        marginLeft: 4,
    },
    card: {
        backgroundColor: "#fff",
        borderRadius: 14,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 1,
    },
    listItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 13,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: "#F2F2F7",
    },
    listItemText: {
        flex: 1,
        fontSize: 15,
        color: "#1C1C1E",
    },
    removeBtn: {
        padding: 4,
    },
    emptyList: {
        paddingHorizontal: 16,
        paddingVertical: 14,
        color: "#AEAEB2",
        fontSize: 14,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: "#F2F2F7",
    },
    addRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 10,
        gap: 10,
    },
    addInput: {
        flex: 1,
        fontSize: 15,
        color: "#1C1C1E",
        paddingVertical: 6,
    },
    addBtn: {
        backgroundColor: "#40916C",
        borderRadius: 8,
        padding: 6,
    },
});
