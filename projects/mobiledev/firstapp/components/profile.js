import React, { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ProfileCard() {
  const user = {
    name: "DAUSTIAN",
    avatar: "https://i.pravatar.cc/150?img=12",
    bio: "Mobile developer | React Native enthusiast",
    followers: 1234,
    following: 567
  };
  const [isFollowed, setIsFollowed] = useState(false);
  const [followers, setFollowers] = useState(user.followers);

  return (
    <View style={styles.container}>
      <Image source={{ uri: user.avatar }} style={{ width: 100, height: 100, borderRadius: 50 }} />
      <Text style={{ fontSize: 30, marginTop: 10 }}>{user.name}</Text>
      <Text style={{ fontSize: 16, marginVertical: 5 }}>{user.bio}</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '60%', marginVertical: 10 }}>
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold' }}>{followers}</Text>
          <Text style={{ fontSize: 14 }}>Followers</Text>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold' }}>{user.following}</Text>
          <Text style={{ fontSize: 14 }}>Following</Text>
        </View>
        <View>  
          <TouchableOpacity onPress={() => {
            setIsFollowed(!isFollowed);
            setFollowers(followers + 1);
          }}>
            <Text
              style={{
                fontSize: 20,
                color: 'white',
                backgroundColor: isFollowed ? '#22c55e' : '#006efd',
                borderRadius: 8,
                padding: 10,
                boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.4)',
              }}
            >
              {isFollowed ? 'Followed' : 'Follow'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    top: 100,
    backgroundColor: '#fff',
    alignItems: 'center',
    height: '100%',
    
  }

  
});