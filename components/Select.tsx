import { useState } from "react";
import {
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

type Props = {
    value: string;
    options: string[];
    placeholder?: string;
    onChange: (value: string) => void;
};

export default function Select({
    value,
    options,
    placeholder = "Seleziona...",
    onChange,
}: Props) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Pressable style={styles.trigger} onPress={() => setOpen(true)}>
                <Text
                    style={[styles.triggerText, !value && styles.placeholder]}
                >
                    {value || placeholder}
                </Text>
                <Text style={styles.chevron}>▾</Text>
            </Pressable>

            <Modal visible={open} transparent animationType="fade">
                <Pressable
                    style={styles.backdrop}
                    onPress={() => setOpen(false)}
                >
                    <View style={styles.sheet}>
                        <FlatList
                            data={options}
                            keyExtractor={(item) => item}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[
                                        styles.option,
                                        item === value && styles.selectedOption,
                                    ]}
                                    onPress={() => {
                                        onChange(item);
                                        setOpen(false);
                                    }}
                                >
                                    <Text
                                        style={[
                                            styles.optionText,
                                            item === value &&
                                                styles.selectedText,
                                        ]}
                                    >
                                        {item}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </Pressable>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    trigger: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderWidth: 1.5,
        borderColor: "#40916C",
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        backgroundColor: "#fff",
    },
    triggerText: {
        fontSize: 15,
        color: "#1C1C1E",
    },
    placeholder: {
        color: "#AEAEB2",
    },
    chevron: {
        fontSize: 14,
        color: "#40916C",
    },
    backdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.35)",
        justifyContent: "flex-end",
    },
    sheet: {
        backgroundColor: "#fff",
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        maxHeight: 320,
        paddingVertical: 8,
    },
    option: {
        paddingVertical: 14,
        paddingHorizontal: 20,
    },
    selectedOption: {
        backgroundColor: "#F0FAF4",
    },
    optionText: {
        fontSize: 16,
        color: "#1C1C1E",
    },
    selectedText: {
        color: "#40916C",
        fontWeight: "600",
    },
});
