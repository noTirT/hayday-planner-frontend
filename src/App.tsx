import React, { useState, useEffect } from "react";
import {
  Calculator,
  Clock,
  DollarSign,
  TrendingUp,
  Leaf,
  Settings,
  AlertCircle,
  Wifi,
  WifiOff,
} from "lucide-react";

interface ProductionItem {
  name: string;
  machine: string;
  timeMinutes: number;
  sellPrice: number;
  ingredients: Array<{ name: string; quantity: number }>;
  profitPerHour: number;
}

interface OptimizationResult {
  schedule: ProductionItem[];
  totalProfitPerHour: number;
  timeInvestmentMatch: string;
}

const HayDayOptimizer: React.FC = () => {
  const [userLevel, setUserLevel] = useState<number>(10);
  const [timeInvestment, setTimeInvestment] = useState<
    "low" | "medium" | "high"
  >("medium");
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [backendStatus, setBackendStatus] = useState<
    "connected" | "disconnected" | "checking"
  >("checking");

  // Check backend connectivity on component mount
  useEffect(() => {
    checkBackendStatus();
  }, []);

  const checkBackendStatus = async () => {
    try {
      const response = await fetch(
        "http://localhost:8080/api/products?level=1",
        {
          method: "GET",
        },
      );

      if (response.ok) {
        setBackendStatus("connected");
      } else {
        setBackendStatus("disconnected");
      }
    } catch (error) {
      setBackendStatus("disconnected");
    }
  };

  const handleOptimize = async () => {
    setIsCalculating(true);

    try {
      const response = await fetch("http://localhost:8080/api/optimize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userLevel,
          timeInvestment,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: OptimizationResult = await response.json();
      setResult(result);
    } catch (error) {
      console.error("Error optimizing production:", error);
      // Fallback to mock data if backend is not available
      const mockResult: OptimizationResult = {
        schedule: [
          {
            name: "Wheat",
            machine: "Wheat Field",
            timeMinutes: 2,
            sellPrice: 1,
            ingredients: [],
            profitPerHour: 30,
          },
          {
            name: "Corn",
            machine: "Corn Field",
            timeMinutes: 5,
            sellPrice: 2,
            ingredients: [],
            profitPerHour: 24,
          },
          {
            name: "Bread",
            machine: "Bakery",
            timeMinutes: 5,
            sellPrice: 6,
            ingredients: [{ name: "Wheat", quantity: 2 }],
            profitPerHour: 72,
          },
        ],
        totalProfitPerHour: 126,
        timeInvestmentMatch: timeInvestment,
      };
      setResult(mockResult);

      // Show error message to user
      alert(
        "Backend server not available. Showing demo data. Please start the Go backend server on port 8080.",
      );
    } finally {
      setIsCalculating(false);
    }
  };

  const getTimeInvestmentDescription = (investment: string) => {
    switch (investment) {
      case "low":
        return "Check game 2-3 times per day";
      case "medium":
        return "Check game 4-6 times per day";
      case "high":
        return "Check game 8+ times per day";
      default:
        return "";
    }
  };

  const getTimeInvestmentColor = (investment: string) => {
    switch (investment) {
      case "low":
        return "text-green-600 bg-green-50";
      case "medium":
        return "text-yellow-600 bg-yellow-50";
      case "high":
        return "text-red-600 bg-red-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-yellow-50 to-orange-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center items-center gap-3 mb-4">
            <Leaf className="w-8 h-8 text-green-600" />
            <h1 className="text-4xl font-bold text-gray-800">
              Hay Day Production Optimizer
            </h1>
            <Leaf className="w-8 h-8 text-green-600" />
          </div>
          <p className="text-gray-600 text-lg">
            Maximize your farm's profit with data-driven production schedules
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Status Banner */}
          {backendStatus !== "connected" && (
            <div className="lg:col-span-3 mb-4">
              <div
                className={`p-4 rounded-lg border ${
                  backendStatus === "checking"
                    ? "bg-yellow-50 border-yellow-200 text-yellow-800"
                    : "bg-red-50 border-red-200 text-red-800"
                }`}
              >
                <div className="flex items-center gap-2">
                  {backendStatus === "checking" ? (
                    <AlertCircle className="w-4 h-4" />
                  ) : (
                    <WifiOff className="w-4 h-4" />
                  )}
                  <span className="font-medium">
                    {backendStatus === "checking"
                      ? "Checking backend connection..."
                      : "Backend server not available - Demo mode active"}
                  </span>
                  {backendStatus === "disconnected" && (
                    <button
                      onClick={checkBackendStatus}
                      className="ml-auto text-sm underline hover:no-underline"
                    >
                      Retry Connection
                    </button>
                  )}
                </div>
                {backendStatus === "disconnected" && (
                  <p className="text-sm mt-1">
                    Start the Go backend server on port 8080 for real
                    optimization data.
                  </p>
                )}
              </div>
            </div>
          )}

          {backendStatus === "connected" && (
            <div className="lg:col-span-3 mb-4">
              <div className="p-3 rounded-lg border bg-green-50 border-green-200 text-green-800">
                <div className="flex items-center gap-2">
                  <Wifi className="w-4 h-4" />
                  <span className="font-medium">
                    Connected to backend server
                  </span>
                </div>
              </div>
            </div>
          )}
          {/* Input Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center gap-2 mb-6">
                <Settings className="w-5 h-5 text-blue-600" />
                <h2 className="text-xl font-semibold text-gray-800">
                  Farm Settings
                </h2>
              </div>

              <div className="space-y-6">
                {/* Level Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Farm Level
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="150"
                    value={userLevel}
                    onChange={(e) =>
                      setUserLevel(
                        Math.min(
                          150,
                          Math.max(1, parseInt(e.target.value) || 1),
                        ),
                      )
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter your farm level (1-150)"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Determines available machines and products
                  </p>
                </div>

                {/* Time Investment */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Time Investment
                  </label>
                  <div className="space-y-2">
                    {(["low", "medium", "high"] as const).map((investment) => (
                      <label key={investment} className="flex items-center">
                        <input
                          type="radio"
                          name="timeInvestment"
                          value={investment}
                          checked={timeInvestment === investment}
                          onChange={(e) =>
                            setTimeInvestment(
                              e.target.value as typeof investment,
                            )
                          }
                          className="mr-3 text-green-600 focus:ring-green-500"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium capitalize">
                              {investment}
                            </span>
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${getTimeInvestmentColor(investment)}`}
                            >
                              {getTimeInvestmentDescription(investment)}
                            </span>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Optimize Button */}
                <button
                  onClick={handleOptimize}
                  disabled={isCalculating}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  {isCalculating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Optimizing...
                    </>
                  ) : (
                    <>
                      <Calculator className="w-4 h-4" />
                      Optimize Production
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-2">
            {result ? (
              <div className="space-y-6">
                {/* Summary Card */}
                <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    <h2 className="text-xl font-semibold text-gray-800">
                      Optimization Results
                    </h2>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium text-green-800">
                          Total Profit/Hour
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-green-600">
                        ${Math.round(result.totalProfitPerHour)}
                      </p>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-800">
                          Time Investment
                        </span>
                      </div>
                      <p className="text-lg font-semibold text-blue-600 capitalize">
                        {result.timeInvestmentMatch}
                      </p>
                    </div>

                    <div className="bg-purple-50 p-4 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Leaf className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-800">
                          Products
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-purple-600">
                        {result.schedule.length}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Production Schedule */}
                <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Recommended Production Schedule
                  </h3>

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4 font-medium text-gray-700">
                            Product
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700">
                            Machine
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700">
                            Time
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700">
                            Sell Price
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700">
                            Profit/Hour
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700">
                            Ingredients
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.schedule
                          .sort((a, b) => a.name.localeCompare(b.name))
                          .map((item, index) => (
                            <tr
                              key={index}
                              className="border-b border-gray-100 hover:bg-gray-50"
                            >
                              <td className="py-3 px-4 font-medium">
                                {item.name}
                              </td>
                              <td className="py-3 px-4 text-gray-600">
                                {item.machine}
                              </td>
                              <td className="py-3 px-4">
                                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                                  {item.timeMinutes}m
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                                  ${item.sellPrice}
                                </span>
                              </td>
                              <td className="py-3 px-4 font-semibold text-green-600">
                                ${Math.round(item.profitPerHour)}
                              </td>
                              <td className="py-3 px-4">
                                {item.ingredients.length > 0 ? (
                                  <div className="text-sm text-gray-600">
                                    {item.ingredients.map((ing, i) => (
                                      <span
                                        key={i}
                                        className="bg-gray-100 px-2 py-1 rounded mr-1"
                                      >
                                        {ing.quantity}x {ing.name}
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="text-gray-400">None</span>
                                )}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg p-12 border border-gray-100 text-center">
                <Calculator className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  Ready to Optimize
                </h3>
                <p className="text-gray-600">
                  Enter your farm level and time investment preference, then
                  click "Optimize Production" to get your personalized
                  production schedule.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-gray-500 text-sm">
          <p>
            Data sourced from Hay Day Wiki • Optimize your farming experience
          </p>
        </div>
      </div>
    </div>
  );
};

export default HayDayOptimizer;
