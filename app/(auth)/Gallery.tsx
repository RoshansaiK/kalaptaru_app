import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Modal,
  StatusBar,
  ScrollView,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { supabase } from "../../utils/supabase";

const { width, height } = Dimensions.get("window");

const colors = {
  primaryGreen: "#1E7145",
  darkGreen: "#155A3B",
  white: "#FFFFFF",
  lightGray: "#F0F0F0",
  mediumGray: "#BDBDBD",
  darkGray: "#333333",
  black: "#000000",
  transparent: "rgba(0,0,0,0)",
};

// Interface for the new gallery image data structure
interface GalleryImage {
  id: string;
  image_url: string;
  caption: string | null;
}

// Custom hook to fetch gallery images from Supabase
const useGalleryImages = () => {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchImages = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("gallery_images")
          .select("id, image_url, caption")
          .order("created_at", { ascending: false }) // Order by most recent
          .limit(10); // Limit to 10 images

        if (error) {
          throw error;
        }

        if (data) {
          setImages(data as GalleryImage[]);
        }
      } catch (error) {
        console.error("Failed to fetch gallery images:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchImages();
  }, []);

  return { images, loading };
};

export default function GalleryScreen() {
  const { images, loading } = useGalleryImages();
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const slideshowRef = useRef<FlatList<GalleryImage>>(null);
  const galleryRef = useRef<FlatList<GalleryImage>>(null); // Ref for the bottom gallery

  const limitedImages = images.slice(0, 10);
  const totalImages = limitedImages.length;

  useEffect(() => {
    if (limitedImages.length > 0) {
      const interval = setInterval(() => {
        setActiveIndex((prevIndex) => {
          const nextIndex = (prevIndex + 1) % limitedImages.length;
          // Sync both FlatLists
          if (slideshowRef.current) {
            slideshowRef.current.scrollToIndex({
              animated: true,
              index: nextIndex,
            });
          }
          if (galleryRef.current) {
            galleryRef.current.scrollToIndex({
              animated: true,
              index: nextIndex,
            });
          }
          return nextIndex;
        });
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [limitedImages]);

  const handleManualScroll = (event: any) => {
    const newIndex = Math.floor(event.nativeEvent.contentOffset.x / width);
    setActiveIndex(newIndex);
    if (galleryRef.current) {
      galleryRef.current.scrollToIndex({
        animated: true,
        index: newIndex,
      });
    }
  };

  const handleThumbnailPress = (index: number) => {
    setActiveIndex(index);
    if (slideshowRef.current) {
      slideshowRef.current.scrollToIndex({
        animated: true,
        index: index,
      });
    }
    // Open the full-screen modal
    setSelectedImage(limitedImages[index]);
  };

  const handlePrev = () => {
    const newIndex = (activeIndex - 1 + totalImages) % totalImages;
    setActiveIndex(newIndex);
    slideshowRef.current?.scrollToIndex({
      animated: true,
      index: newIndex,
    });
    galleryRef.current?.scrollToIndex({
      animated: true,
      index: newIndex,
    });
  };

  const handleNext = () => {
    const newIndex = (activeIndex + 1) % totalImages;
    setActiveIndex(newIndex);
    slideshowRef.current?.scrollToIndex({
      animated: true,
      index: newIndex,
    });
    galleryRef.current?.scrollToIndex({
      animated: true,
      index: newIndex,
    });
  };

  const renderSlideshowItem = ({ item }: { item: GalleryImage }) => (
    <TouchableOpacity
      style={styles.slideshowImageContainer}
      onPress={() => setSelectedImage(item)}
    >
      <Image source={{ uri: item.image_url }} style={styles.slideshowImage} />
    </TouchableOpacity>
  );

  const renderGalleryItem = ({
    item,
    index,
  }: {
    item: GalleryImage;
    index: number;
  }) => (
    <TouchableOpacity
      style={[
        styles.galleryItemContainer,
        index === activeIndex && styles.activeGalleryItem, // Highlight active item
      ]}
      onPress={() => handleThumbnailPress(index)}
    >
      <Image source={{ uri: item.image_url }} style={styles.galleryImage} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.mainContainer}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar
          barStyle="light-content"
          backgroundColor={colors.primaryGreen}
        />

        <View style={styles.header}>
          <Text style={styles.headerTitle}>Gallery</Text>
        </View>

        {loading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color={colors.primaryGreen} />
          </View>
        ) : limitedImages.length > 0 ? (
          <ScrollView contentContainerStyle={styles.scrollViewContent}>
            {/* Slideshow Section */}
            <View style={styles.slideshowSection}>
              <FlatList
                ref={slideshowRef}
                data={limitedImages}
                renderItem={renderSlideshowItem}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={handleManualScroll}
              />
              <TouchableOpacity
                style={[styles.arrowButton, styles.leftArrow]}
                onPress={handlePrev}
              >
                <FontAwesome
                  name="chevron-left"
                  size={24}
                  color={colors.white}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.arrowButton, styles.rightArrow]}
                onPress={handleNext}
              >
                <FontAwesome
                  name="chevron-right"
                  size={24}
                  color={colors.white}
                />
              </TouchableOpacity>

              <View style={styles.slideshowCaption}>
                {limitedImages[activeIndex] && (
                  <Text style={styles.slideshowCaptionText}>
                    {limitedImages[activeIndex].caption}
                  </Text>
                )}
              </View>
            </View>

            {/* Gallery Section */}
            <View style={styles.gallerySection}>
              <Text style={styles.gallerySectionTitle}>All Images</Text>
              <FlatList
                ref={galleryRef}
                data={limitedImages}
                renderItem={renderGalleryItem}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.galleryListContent}
              />
            </View>

            {/* Support Text Section */}
            <View style={styles.supportContainer}>
              <Text style={styles.supportText}>
                © Kalapataru. All rights reserved.
              </Text>
              <Text style={styles.supportText}>
                For technical support, please contact our team.
              </Text>
            </View>
          </ScrollView>
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No images found.</Text>
          </View>
        )}

        {/* Full-screen Modal View */}
        <Modal
          visible={!!selectedImage}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setSelectedImage(null)}
        >
          <View style={styles.modalOverlay}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setSelectedImage(null)}
            >
              <FontAwesome name="times-circle" size={30} color={colors.white} />
            </TouchableOpacity>
            {selectedImage && (
              <View style={styles.fullScreenImageContainer}>
                <Image
                  source={{ uri: selectedImage.image_url }}
                  style={styles.fullScreenImage}
                  resizeMode="contain"
                />
                <Text style={styles.fullScreenCaptionText}>
                  {selectedImage.caption}
                </Text>
              </View>
            )}
          </View>
        </Modal>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: colors.white, // New: Main background color is white
  },
  backgroundImage: {
    // This style is now unused since we're using a solid color
    flex: 1,
    resizeMode: "cover",
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.white, // New: SafeArea background is white
  },
  scrollViewContent: {
    paddingBottom: 20,
    backgroundColor: colors.white, // New: ScrollView content background is white
  },
  header: {
    backgroundColor: colors.primaryGreen,
    padding: 15,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3.84,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.white,
    textTransform: "uppercase",
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: height / 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    marginTop: 50,
  },
  emptyText: {
    fontSize: 18,
    color: colors.mediumGray,
    textAlign: "center",
  },
  // Slideshow Section
  slideshowSection: {
    marginTop: 20,
    backgroundColor: colors.primaryGreen, // New: Green background for the slideshow card
    borderRadius: 15,
    marginHorizontal: 15,
    overflow: "hidden",
    elevation: 8,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5.46,
    borderWidth: 2, // New: Added border
    borderColor: colors.darkGreen, // New: Darker green border
  },
  slideshowImageContainer: {
    width: width - 34, // Adjusted width for new border
    height: 250,
    borderRadius: 15,
    overflow: "hidden",
  },
  slideshowImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  slideshowCaption: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  slideshowCaptionText: {
    fontSize: 18,
    color: colors.white,
    fontWeight: "bold",
    textAlign: "center",
  },
  // Slideshow Navigation Arrows
  arrowButton: {
    position: "absolute",
    top: "40%",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    padding: 10,
    borderRadius: 25,
    zIndex: 1,
  },
  leftArrow: {
    left: 10,
  },
  rightArrow: {
    right: 10,
  },
  // Gallery Section
  gallerySection: {
    marginTop: 25,
    marginHorizontal: 15,
  },
  gallerySectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.darkGray,
    marginBottom: 10,
    marginLeft: 5,
  },
  galleryListContent: {
    paddingVertical: 5,
  },
  galleryItemContainer: {
    width: 100,
    height: 100,
    borderRadius: 10,
    marginRight: 10,
    overflow: "hidden",
    borderWidth: 3, // New: Thicker border
    borderColor: colors.primaryGreen, // New: Green border
  },
  galleryImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  activeGalleryItem: {
    borderColor: colors.darkGreen, // Highlight active item with a different color
    borderWidth: 4,
  },
  // Support Text Section
  supportContainer: {
    marginTop: 30,
    padding: 20,
    backgroundColor: colors.primaryGreen, // New: Green background for support text
    borderRadius: 15,
    marginHorizontal: 15,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  supportText: {
    fontSize: 13,
    color: colors.white, // New: White text color for readability
    textAlign: "center",
    lineHeight: 20,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.95)",
    justifyContent: "center",
    alignItems: "center",
  },
  closeButton: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 1,
  },
  fullScreenImageContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  fullScreenImage: {
    width: width * 0.95,
    height: height * 0.75,
    borderRadius: 10,
  },
  fullScreenCaptionText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 15,
    textAlign: "center",
  },
});
