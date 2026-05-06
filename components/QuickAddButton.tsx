import { Pressable, StyleSheet, Text } from "react-native";

type Props = {
    label: string;
    onPress: () => void;
};

export default function QuickAddButton({ label, onPress }: Props) {
    return (
        <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={`Aggiungi ${label} euro`}
        >
            <Text style={styles.label}>+{label}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        backgroundColor: "#F2F2F7",
        borderRadius: 24,
        paddingVertical: 10,
        paddingHorizontal: 18,
        margin: 4,
        borderWidth: 1,
        borderColor: "#E0E0E0",
    },
    pressed: {
        backgroundColor: "#E0E0E0",
    },
    label: {
        fontSize: 15,
        fontWeight: "600",
        color: "#1C1C1E",
    },
});
