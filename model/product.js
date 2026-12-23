const mongoose = require('mongoose');

const CATEGORIES_LABEL = {
  "electronics" : "Electronics",
  "fashion" : "Fashion",
  "home-kitchen" : "Home & Kitchen",
  "beauty" : "Beauty",
  "sports" : "Sports",
  "books" : "Books",
  "toys" : "Toys",
  "pets" : "Pets",
  "baby" : "Baby",
  "industrial" : "Industrial"
};
const CATEGORIES = Object.keys(CATEGORIES_LABEL);

const productSchema = new mongoose.Schema({
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000
    },
    category: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true, // allows you to jump directly to a category
      enum : {
        values : CATEGORIES,
        message : "{VALUE} is not a valid category" // this is the error message that is displayed when wrong category is entered
      }
    },
    subCategory: {
      type: String,
      trim: true
    },
    brand: {
      type: String,
      trim: true
    },
  
    // Media
    images: [
      {
        type: String 
      }
    ],
  
    specifications: {
      type: Map,
      of: String
    },
  
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    totalReviews: {
      type: Number,
      default: 0
    },
  
    isActive: {
      type: Boolean,
      default: true // lets admin delist a product from catalog without deleting it
    }
  
  }, { timestamps: true });
  
productSchema.index({ name: "text", description: "text" , brand : "text"}); // this is mongodb's default seach engine , let's you search
const product = mongoose.model("items", productSchema)
module.exports = product;
module.exports.CATEGORIES_LABEL = CATEGORIES_LABEL;

// since product in different categories have different attributes , a map lets you store key and value pairs