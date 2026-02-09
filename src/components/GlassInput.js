import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { StyleSheet, TextInput, View } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';

export default function GlassInput({ icon, iconColor = COLORS.gray, ...props }) {
    return (
        <View style={styles.container}>
            <BlurView intensity={20} tint="light" style={styles.blur}>
                <View style={styles.row}>
                    {icon && <Ionicons name={icon} size={20} color={iconColor} style={styles.icon} />}
                    <TextInput
                        placeholderTextColor={COLORS.gray}
                        style={styles.input}
                        {...props}
                    />
                </View>
            </BlurView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 15,
        borderRadius: SIZES.radius,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
        backgroundColor: COLORS.glass,
    },
    blur: {
        padding: 15,
        width: '100%',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    icon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        color: COLORS.white,
        fontSize: SIZES.medium,
    },
});
