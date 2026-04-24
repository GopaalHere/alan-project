import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point"
      },
      coordinates: {
        type: [Number], // [lng, lat]
        required: true
      }
    },
    timestamp: {
      type: Date,
      required: true,
      default: Date.now
    },
    photoUrl: {
      type: String,
      required: true
    },
    brightnessScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },
    brightnessMethod: {
      type: String,
      enum: ["histogram", "ml_model"],
      default: "histogram"
    },
    pollutionLevel: {
      type: String,
      enum: ["low", "medium", "high"],
    },

    pollutionLabel: {
      type: String,
    },

    impact: {
      type: String,
    },
    tags: [
      {
        type: String,
        enum: ["streetlight", "residential", "commercial", "billboard", "vehicle", "other"],
        default: "other"
      }
    ],
    notes: {
      type: String,
      trim: true
    },
    validated: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

reportSchema.index({ location: "2dsphere" });

const Report = mongoose.model("Report", reportSchema);

export default Report;
