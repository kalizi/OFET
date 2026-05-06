import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { formatAmount } from "@/lib/format";
import { ReceiptItem } from "@/lib/types";

type Props = {
    items: ReceiptItem[];
    totalCents: number;
    onDeleteItem: (id: string) => void;
};

export default function ReceiptView({
    items,
    totalCents,
    onDeleteItem,
}: Props) {
    const scrollRef = useRef<ScrollView>(null);

    useEffect(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
    }, [items.length]);

    return (
        <ScrollView
            ref={scrollRef}
            style={styles.container}
            contentContainerStyle={styles.content}
        >
            {items.length === 0 ? (
                <Text style={styles.empty}>Nessuna riga aggiunta</Text>
            ) : null}

            {items.map((item) => (
                <View key={item.id} style={styles.row}>
                    <Text style={styles.name} numberOfLines={1}>
                        {item.name}
                    </Text>

                    <View style={styles.rightRow}>
                        <Text style={styles.value}>
                            {formatAmount(item.valueCents)}
                        </Text>
                        <Pressable
                            onPress={() => onDeleteItem(item.id)}
                            hitSlop={8}
                            accessibilityRole="button"
                            accessibilityLabel={`Elimina riga ${item.name}`}
                        >
                            <Ionicons
                                name="trash-outline"
                                size={16}
                                color="#8E8E93"
                            />
                        </Pressable>
                    </View>
                </View>
            ))}

            <View style={styles.totalWrap}>
                <View style={styles.dashed} />
                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Totale</Text>
                    <Text style={styles.totalValue}>
                        {formatAmount(totalCents)}
                    </Text>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        maxHeight: 340,
    },
    content: {
        padding: 16,
        paddingBottom: 20,
    },
    empty: {
        fontSize: 14,
        color: "#8E8E93",
        marginBottom: 12,
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 6,
        gap: 10,
    },
    name: {
        flex: 1,
        color: "#1C1C1E",
        fontSize: 15,
    },
    rightRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    value: {
        color: "#1C1C1E",
        fontSize: 15,
        fontWeight: "600",
    },
    totalWrap: {
        marginTop: 8,
    },
    dashed: {
        borderTopWidth: 1,
        borderStyle: "dashed",
        borderColor: "#C7C7CC",
        marginBottom: 8,
    },
    totalRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: "700",
        color: "#1C1C1E",
    },
    totalValue: {
        fontSize: 18,
        fontWeight: "800",
        color: "#1C1C1E",
    },
});
