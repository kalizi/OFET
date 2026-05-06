import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Select from "./Select";

type Props = {
    category: string;
    store: string;
    name: string;
    categories: string[];
    stores: string[];
    onChangeCategory: (v: string) => void;
    onChangeStore: (v: string) => void;
    onChangeName: (v: string) => void;
};

export default function DetailsSection({
    category,
    store,
    name,
    categories,
    stores,
    onChangeCategory,
    onChangeStore,
    onChangeName,
}: Props) {
    const [expanded, setExpanded] = useState(false);

    return (
        <View style={styles.container}>
            <Pressable
                style={styles.toggle}
                onPress={() => setExpanded((v) => !v)}
            >
                <Text style={styles.toggleText}>
                    {expanded ? "▾" : "›"} Aggiungi dettagli
                </Text>
            </Pressable>

            {expanded && (
                <View style={styles.fields}>
                    <View style={styles.row}>
                        <View style={styles.col}>
                            <Text style={styles.label}>Categoria</Text>
                            <Select
                                value={category}
                                options={categories}
                                placeholder="Seleziona..."
                                onChange={onChangeCategory}
                            />
                        </View>
                        <View style={styles.spacer} />
                        <View style={styles.col}>
                            <Text style={styles.label}>Store</Text>
                            <Select
                                value={store}
                                options={stores}
                                placeholder="Seleziona..."
                                onChange={onChangeStore}
                            />
                        </View>
                    </View>

                    <View style={styles.nameField}>
                        <Text style={styles.label}>Nome</Text>
                        <TextInput
                            style={styles.input}
                            value={name}
                            onChangeText={onChangeName}
                            placeholder="Descrizione..."
                            placeholderTextColor="#AEAEB2"
                        />
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 8,
    },
    toggle: {
        paddingVertical: 8,
    },
    toggleText: {
        fontSize: 14,
        color: "#40916C",
        fontWeight: "600",
    },
    fields: {
        marginTop: 8,
        gap: 12,
    },
    row: {
        flexDirection: "row",
        alignItems: "flex-end",
    },
    col: {
        flex: 1,
    },
    spacer: {
        width: 12,
    },
    label: {
        fontSize: 12,
        fontWeight: "700",
        color: "#40916C",
        marginBottom: 6,
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    nameField: {},
    input: {
        borderWidth: 1.5,
        borderColor: "#40916C",
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 15,
        color: "#1C1C1E",
        backgroundColor: "#fff",
    },
});
