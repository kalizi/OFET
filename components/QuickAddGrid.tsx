import { StyleSheet, View } from "react-native";
import QuickAddButton from "./QuickAddButton";
import { QUICK_ADD } from "@/lib/format";

type Props = {
    onAddCents: (cents: number) => void;
};

export default function QuickAddGrid({ onAddCents }: Props) {
    return (
        <>
            <View style={styles.row}>
                {QUICK_ADD.slice(0, 4).map((button) => (
                    <QuickAddButton
                        key={button.cents}
                        label={button.label}
                        onPress={() => onAddCents(button.cents)}
                    />
                ))}
            </View>
            <View style={styles.row}>
                {QUICK_ADD.slice(4).map((button) => (
                    <QuickAddButton
                        key={button.cents}
                        label={button.label}
                        onPress={() => onAddCents(button.cents)}
                    />
                ))}
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        marginBottom: 4,
    },
});
