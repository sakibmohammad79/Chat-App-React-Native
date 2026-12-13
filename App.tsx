import { StyleSheet, Text, View } from 'react-native';

function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Welcome to chat app</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#161b47',
    textAlign: 'center',
  },
  text: {
    color: '#fff',
    fontSize: 20,
  },
});

export default App;
