import { BlurView } from 'expo-blur';
import { StyleSheet, View } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';

export default function GlassCard({ children, style }) {
    return (
        <View style={[styles.container, style]}>
            <BlurView intensity={30} tint="dark" style={styles.blur}>
                {children}
            </BlurView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: SIZES.radius,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
        backgroundColor: 'rgba(15, 23, 42, 0.6)', // Semi-transparent dark blue as base
        marginVertical: 10,
    },
    blur: {
        padding: 20,
    },
});
