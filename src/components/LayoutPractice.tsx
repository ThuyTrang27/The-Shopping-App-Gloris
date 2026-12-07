import { View, StyleSheet } from 'react-native';
import React from 'react'

const LayoutPractice = () => {
  return (
    <View style = {styles.container}>
      <View style = {{flex: 1,backgroundColor: '#1955cd', flexDirection: 'row', borderColor: 'black', borderWidth: 1}}>
        <View style = {{flex: 1,backgroundColor: '#f52323', borderColor: 'black', borderWidth: 1}}>
            Box 1.1
        </View>
        <View style = {{flex: 1,backgroundColor: '#a6f523', borderColor: 'black', borderWidth: 1}}>
            Box 1.2
        </View>
        <View style = {{flex: 1,backgroundColor: '#06b5cc', borderColor: 'black', borderWidth: 1}}>
            Box 1.3
        </View>
        <View style = {{flex: 1,backgroundColor: '#23f5a6', borderColor: 'black', borderWidth: 1}}>
            Box 1.4
        </View>
      </View>
        <View style = {{flex: 3,backgroundColor: '#f5a623', borderColor: 'black', borderWidth: 1}}>
            Box 2
        </View>
        <View style = {{flex: 1,backgroundColor: '#d56109', flexDirection: 'row', borderColor: 'black', borderWidth: 1}}>
        <View style = {{flex: 1,backgroundColor: '#ebf523', borderColor: 'black', borderWidth: 1}}>
            Box 3.1
        </View>
        <View style = {{flex: 1,backgroundColor: '#08ba26', borderColor: 'black', borderWidth: 1}}>
            Box 3.2
        </View>
        </View>
    </View>
  )
}
    
const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
    },

})
export default LayoutPractice