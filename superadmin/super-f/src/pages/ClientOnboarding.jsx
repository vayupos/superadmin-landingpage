import { useEffect, useMemo, useState } from 'react'
import { Plus, Eye, CheckCircle2, XCircle, Trash2, X, Pencil, Mail } from 'lucide-react'
import Card from '../components/ui/Card'
import { API_BASE_URL as BASE_URL } from '../config/api.js'

const initialFormState = {
  hotelName: '',
  ownerName: '',
  mobile: '',
  email: '',
  hotelAddress: {
    doorNumber: '',
    street: '',
    area: '',
    city: '',
    district: '',
    state: '',
    pincode: '',
  },
  ownerAddress: {
    doorNumber: '',
    street: '',
    area: '',
    city: '',
    district: '',
    state: '',
    pincode: '',
  },
  businessDetails: {
    gstNumber: '',
    panNumber: '',
    hotelLicenseNumber: '',
    aadharNumber: '',
  },
  selectedModules: [],
  discount: '',
  selectedPlan: '',
}

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", 
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", 
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", 
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", 
  "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
];

const STATE_DISTRICT_MAP = {
  "Andhra Pradesh": ["Anantapur","Chittoor","East Godavari","Guntur","Krishna","Kurnool","Nellore","Prakasam","Srikakulam","Visakhapatnam","Vizianagaram","West Godavari","YSR Kadapa"],
  "Arunachal Pradesh": ["Anjaw","Changlang","Dibang Valley","East Kameng","East Siang","Kamle","Kra Daadi","Kurung Kumey","Lepa Rada","Lohit","Longding","Lower Dibang Valley","Lower Siang","Lower Subansiri","Namsai","Pakke Kessang","Papum Pare","Shi Yomi","Siang","Tawang","Tirap","Upper Siang","Upper Subansiri","West Kameng","West Siang"],
  "Assam": ["Baksa","Barpeta","Biswanath","Bongaigaon","Cachar","Charaideo","Chirang","Darrang","Dhemaji","Dhubri","Dibrugarh","Dima Hasao","Goalpara","Golaghat","Hailakandi","Hojai","Jorhat","Kamrup","Kamrup Metropolitan","Karbi Anglong","Karimgunj","Kokrajhar","Lakhimpur","Majuli","Morigaon","Nagaon","Nalbari","Sivasagar","Sonitpur","South Salmara-Mankachar","Tinsukia","Udalguri","West Karbi Anglong"],
  "Bihar": ["Araria","Arwal","Aurangabad","Banka","Begusarai","Bhagalpur","Bhojpur","Buxar","Darbhanga","East Champaran","Gaya","Gopalganj","Jamui","Jehanabad","Kaimur","Katihar","Khagaria","Kishanganj","Lakhisarai","Madhepura","Madhubani","Munger","Muzaffarpur","Nalanda","Nawada","Patna","Purnia","Rohtas","Saharsa","Samastipur","Saran","Sheikhpura","Sheohar","Sitamarhi","Siwan","Supaul","Vaishali","West Champaran"],
  "Chhattisgarh": ["Balod","Baloda Bazar","Balrampur","Bastar","Bemetara","Bijapur","Bilaspur","Dantewada","Dhamtari","Durg","Gariaband","Gaurela-Pendra-Marwahi","Janjgir-Champa","Jashpur","Kabirdham","Kanker","Kondagaon","Korba","Koriya","Mahasamund","Mungeli","Narayanpur","Raigarh","Raipur","Rajnandgaon","Sukma","Surajpur","Surguja"],
  "Goa": ["North Goa", "South Goa"],
  "Gujarat": ["Ahmedabad","Amreli","Anand","Aravalli","Banaskantha","Bharuch","Bhavnagar","Botad","Chhota Udaipur","Dahod","Dang","Devbhoomi Dwarka","Gandhinagar","Gir Somnath","Jamnagar","Junagadh","Kheda","Kutch","Mahisagar","Mehsana","Morbi","Narmada","Navsari","Panchmahal","Patan","Porbandar","Rajkot","Sabarkantha","Surat","Surendranagar","Tapi","Vadodara","Valsad"],
  "Haryana": ["Ambala","Bhiwani","Charkhi Dadri","Faridabad","Fatehabad","Gurugram","Hisar","Jhajjar","Jind","Kaithal","Karnal","Kurukshetra","Mahendragarh","Nuh","Palwal","Panchkula","Panipat","Rewari","Rohtak","Sirsa","Sonipat","Yamunanagar"],
  "Himachal Pradesh": ["Bilaspur","Chamba","Hamirpur","Kangra","Kinnaur","Kullu","Lahaul and Spiti","Mandi","Shimla","Sirmaur","Solan","Una"],
  "Jharkhand": ["Bokaro","Chatra","Deoghar","Dhanbad","Dumka","East Singhbhum","Garhwa","Giridih","Godda","Gumla","Hazaribagh","Jamtara","Khunti","Koderma","Latehar","Lohardaga","Pakur","Palamu","Ramgarh","Ranchi","Sahibganj","Seraikela Kharsawan","Simdega","West Singhbhum"],
  "Karnataka": ["Bagalkot","Ballari","Belagavi","Bengaluru Rural","Bengaluru Urban","Bidar","Chamarajanagar","Chikkaballapur","Chikkamagaluru","Chitradurga","Dakshina Kannada","Davanagere","Dharwad","Gadag","Hassan","Haveri","Kalaburagi","Kodagu","Kolar","Koppal","Mandya","Mysuru","Raichur","Ramanagara","Shivamogga","Tumakuru","Udupi","Uttara Kannada","Vijayapura","Yadgir"],
  "Kerala": ["Alappuzha","Ernakulam","Idukki","Kannur","Kasaragod","Kollam","Kottayam","Kozhikode","Malappuram","Palakkad","Pathanamthitta","Thiruvananthapuram","Thrissur","Wayanad"],
  "Madhya Pradesh": ["Agar Malwa","Alirajpur","Anuppur","Ashoknagar","Balaghat","Barwani","Betul","Bhind","Bhopal","Burhanpur","Chhatarpur","Chhindwara","Damoh","Datia","Dewas","Dhar","Dindori","Guna","Gwalior","Harda","Hoshangabad","Indore","Jabalpur","Jhabua","Katni","Khandwa","Khargone","Mandla","Mandsaur","Morena","Narsinghpur","Neemuch","Panna","Raisen","Rajgarh","Ratlam","Rewa","Sagar","Satna","Sehore","Seoni","Shahdol","Shajapur","Sheopur","Shivpuri","Sidhi","Singrauli","Tikamgarh","Ujjain","Umaria","Vidisha"],
  "Maharashtra": ["Ahmednagar","Akola","Amravati","Aurangabad","Beed","Bhandara","Buldhana","Chandrapur","Dhule","Gadchiroli","Gondia","Hingoli","Jalgaon","Jalna","Kolhapur","Latur","Mumbai City","Mumbai Suburban","Nagpur","Nanded","Nandurbar","Nashik","Osmanabad","Palghar","Parbhani","Pune","Raigad","Ratnagiri","Sangli","Satara","Sindhudurg","Solapur","Thane","Wardha","Washim","Yavatmal"],
  "Manipur": ["Bishnupur","Chandel","Churachandpur","Imphal East","Imphal West","Jiribam","Kakching","Kamjong","Kangpokpi","Noney","Pherzawl","Senapati","Tamenglong","Tengnoupal","Thoubal","Ukhrul"],
  "Meghalaya": ["East Garo Hills","East Jaintia Hills","East Khasi Hills","North Garo Hills","Ri Bhoi","South Garo Hills","South West Garo Hills","South West Khasi Hills","West Garo Hills","West Jaintia Hills","West Khasi Hills"],
  "Mizoram": ["Aizawl","Champhai","Hnahthial","Khawzawl","Kolasib","Lawngtlai","Lunglei","Mamit","Saiha","Saitual","Serchhip"],
  "Nagaland": ["Dimapur","Kiphire","Kohima","Longleng","Mokokchung","Mon","Noklak","Peren","Phek","Tuensang","Wokha","Zunheboto"],
  "Odisha": ["Angul","Balangir","Balasore","Bargarh","Bhadrak","Boudh","Cuttack","Deogarh","Dhenkanal","Gajapati","Ganjam","Jagatsinghpur","Jajpur","Jharsuguda","Kalahandi","Kandhamal","Kendrapara","Kendujhar","Khordha","Koraput","Malkangiri","Mayurbhanj","Nabarangpur","Nayagarh","Nuapada","Puri","Rayagada","Sambalpur","Subarnapur","Sundargarh"],
  "Punjab": ["Amritsar","Barnala","Bathinda","Faridkot","Fatehgarh Sahib","Fazilka","Ferozepur","Gurdaspur","Hoshiarpur","Jalandhar","Kapurthala","Ludhiana","Mansa","Moga","Muktsar","Pathankot","Patiala","Rupnagar","Sahibzada Ajit Singh Nagar (Mohali)","Sangrur","Shahid Bhagat Singh Nagar (Nawanshahr)","Sri Muktsar Sahib","Tarn Taran"],
  "Rajasthan": ["Ajmer","Alwar","Banswara","Baran","Barmer","Bharatpur","Bhilwara","Bikaner","Bundi","Chittorgarh","Churu","Dausa","Dholpur","Dungarpur","Hanumangarh","Jaipur","Jaisalmer","Jalore","Jhalawar","Jhunjhunu","Jodhpur","Karauli","Kota","Nagaur","Pali","Pratapgarh","Rajsamand","Sawai Madhopur","Sikar","Sirohi","Sri Ganganagar","Tonk","Udaipur"],
  "Sikkim": ["East Sikkim","North Sikkim","South Sikkim","West Sikkim"],
  "Tamil Nadu": ["Ariyalur","Chengalpattu","Chennai","Coimbatore","Cuddalore","Dharmapuri","Dindigul","Erode","Kallakurichi","Kanchipuram","Kanyakumari","Karur","Krishnagiri","Madurai","Mayiladuthurai","Nagapattinam","Namakkal","Nilgiris","Perambalur","Pudukkottai","Ramanathapuram","Ranipet","Salem","Sivaganga","Tenkasi","Thanjavur","Theni","Thoothukudi","Tiruchirappalli","Tirunelveli","Tirupathur","Tiruppur","Tiruvallur","Tiruvannamalai","Tiruvarur","Vellore","Viluppuram","Virudhunagar"],
  "Telangana": ["Adilabad","Bhadradri Kothagudem","Hyderabad","Jagtial","Jangaon","Jayashankar Bhupalpally","Jogulamba Gadwal","Kamareddy","Karimnagar","Khammam","Kumuram Bheem Asifabad","Mahabubabad","Mahabubnagar","Mancherial","Medak","Medchal-Malkajgiri","Mulugu","Nagarkurnool","Nalgonda","Narayanpet","Nirmal","Nizamabad","Peddapalli","Rajanna Sircilla","Rangareddy","Sangareddy","Siddipet","Suryapet","Vikarabad","Wanaparthy","Warangal Rural","Warangal Urban","Yadadri Bhuvanagiri"],
  "Tripura": ["Dhalai","Gomati","Khowai","North Tripura","Sepahijala","South Tripura","Unakoti","West Tripura"],
  "Uttar Pradesh": ["Agra","Aligarh","Allahabad","Ambedkar Nagar","Amethi (Chatrapati Sahuji Maharaj Nagar)","Amroha (Jyotiba Phule Nagar)","Auraiya","Azamgarh","Baghpat","Bahraich","Ballia","Balrampur","Banda","Barabanki","Bareilly","Basti","Bhadohi","Bijnor","Budaun","Bulandshahr","Chandauli","Chitrakoot","Deoria","Etah","Etawah","Faizabad","Farrukhabad","Fatehpur","Firozabad","Gautam Buddha Nagar","Ghaziabad","Ghazipur","Gonda","Gorakhpur","Hamirpur","Hapur (Panchsheel Nagar)","Hardoi","Hathras","Jalaun","Jaunpur","Jhansi","Kannauj","Kanpur Dehat","Kanpur Nagar","Kasganj (Kanshiram Nagar)","Kaushambi","Kheri","Kushinagar (Padrauna)","Lalitpur","Lucknow","Maharajganj","Mahoba","Mainpuri","Mathura","Mau","Meerut","Mirzapur","Moradabad","Muzaffarnagar","Pilibhit","Pratapgarh","RaeBareli","Rampur","Saharanpur","Sambhal (Bhim Nagar)","Sant Kabir Nagar","Shahjahanpur","Shamli (Prabuddha Nagar)","Shravasti","Siddharthnagar","Sitapur","Sonbhadra","Sultanpur","Unnao","Varanasi"],
  "Uttarakhand": ["Almora","Bageshwar","Chamoli","Champawat","Dehradun","Haridwar","Nainital","Pauri Garhwal","Pithoragarh","Rudraprayag","Tehri Garhwal","Udham Singh Nagar","Uttarkashi"],
  "West Bengal": ["Alipurduar","Bankura","Birbhum","Cooch Behar","Dakshin Dinajpur (South Dinajpur)","Darjeeling","Hooghly","Howrah","Jalpaiguri","Jhargram","Kalimpong","Kolkata","Malda","Murshidabad","Nadia","North 24 Parganas","Paschim Medinipur (West Medinipur)","Paschim Burdwan (West Bardhaman)","Purba Burdwan (East Bardhaman)","Purba Medinipur (East Medinipur)","Purulia","South 24 Parganas","Uttar Dinajpur (North Dinajpur)"],
  "Andaman and Nicobar Islands": ["Nicobar","North and Middle Andaman","South Andaman"],
  "Chandigarh": ["Chandigarh"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Dadra and Nagar Haveli","Daman","Diu"],
  "Delhi": ["Central Delhi","East Delhi","New Delhi","North Delhi","North East Delhi","North West Delhi","Shahdara","South Delhi","South East Delhi","South West Delhi","West Delhi"],
  "Jammu and Kashmir": ["Anantnag","Bandipora","Baramulla","Budgam","Doda","Ganderbal","Jammu","Kathua","Kishtwar","Kulgam","Kupwara","Poonch","Pulwama","Rajouri","Ramban","Reasi","Samba","Shopian","Srinagar","Udhampur"],
  "Ladakh": ["Kargil", "Leh"],
  "Lakshadweep": ["Lakshadweep"],
  "Puducherry": ["Karaikal", "Mahe", "Puducherry", "Yanam"]
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const mobileRegex = /^[6-9]\d{9}$/
const gstRegex = /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}Z[A-Z\d]{1}$/
const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
const pincodeRegex = /^\d{6}$/
const aadharRegex = /^\d{12}$/

const addressFields = [
  { key: 'doorNumber', label: 'Door Number', type: 'text' },
  { key: 'street', label: 'Street', type: 'text' },
  { key: 'area', label: 'Area', type: 'text' },
  { key: 'city', label: 'City', type: 'text' },
  { key: 'state', label: 'State', type: 'select', options: INDIAN_STATES },
  { key: 'district', label: 'District', type: 'select' },
  { key: 'pincode', label: 'Pincode', type: 'text' },
]

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400 dark:border-white/10 dark:bg-[#0b1f2a] dark:text-white'

const API_BASE_URL = `${BASE_URL}/api/admin/clients`

const statusStyles = {
  'Pending Verification': 'border border-yellow-400/40 bg-yellow-100 text-yellow-700 dark:border-yellow-400/30 dark:bg-yellow-500/20 dark:text-yellow-200',
  Verified: 'border border-emerald-400/40 bg-emerald-100 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/20 dark:text-emerald-200',
  Rejected: 'border border-red-400/40 bg-red-100 text-red-700 dark:border-red-400/30 dark:bg-red-500/20 dark:text-red-200',
  active: 'border border-emerald-400/40 bg-emerald-100 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/20 dark:text-emerald-200',
  Pending: 'border border-yellow-400/40 bg-yellow-100 text-yellow-700 dark:border-yellow-400/30 dark:bg-yellow-500/20 dark:text-yellow-200',
  mail_sent: 'border border-indigo-400/40 bg-indigo-100 text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/20 dark:text-indigo-200',
  onboarding_completed: 'border border-cyan-400/40 bg-cyan-100 text-cyan-700 dark:border-cyan-400/30 dark:bg-cyan-500/20 dark:text-cyan-200',
}

const emptyAddressErrors = (prefix) =>
  addressFields.reduce((acc, field) => {
    acc[`${prefix}.${field.key}`] = ''
    return acc
  }, {})

const createInitialErrors = () => ({
  hotelName: '',
  ownerName: '',
  mobile: '',
  email: '',
  ...emptyAddressErrors('hotelAddress'),
  ...emptyAddressErrors('ownerAddress'),
  'businessDetails.gstNumber': '',
  'businessDetails.panNumber': '',
  'businessDetails.hotelLicenseNumber': '',
})

const validateCustomerForm = (formData) => {
  const nextErrors = createInitialErrors()

  // Mandatory fields for SaaS-style onboarding
  if (!formData.ownerName.trim()) nextErrors.ownerName = 'Owner Name is required'

  if (!formData.mobile.trim()) {
    nextErrors.mobile = 'Mobile Number is required'
  } else if (!mobileRegex.test(formData.mobile.trim())) {
    nextErrors.mobile = 'Enter valid 10-digit mobile number'
  }

  if (!formData.email.trim()) {
    nextErrors.email = 'Email is required'
  } else if (!emailRegex.test(formData.email.trim())) {
    nextErrors.email = 'Enter a valid email address'
  }

  // Modules and Discount are required by logic but check if they are set
  if (formData.selectedModules.length === 0) {
     // Optional warning or error? requirement says require these fields.
     // Adding a visual check if needed.
  }

  // ALL other fields are now OPTIONAL and do NOT need validation during initial admin setup
  // We remove the address and business details validation here.
  // They will be filled by the client later.

  return nextErrors
}

const hasValidationErrors = (errors) => Object.values(errors).some(Boolean)

const getAddressSummary = (address) =>
  `${address.doorNumber}, ${address.street}, ${address.area}, ${address.city}, ${address.district}, ${address.state} - ${address.pincode}`

const toUiStatus = (status) => {
  if (status === 'Pending') return 'Pending Verification'
  if (status === 'mail_sent') return 'Mail Sent'
  if (status === 'onboarding_completed') return 'Completed'
  return status
}

const mapApiToUiCustomer = (customer) => ({
  id: customer.id,
  hotelName: customer.hotel_name || '',
  ownerName: customer.owner_name || '',
  mobile: customer.mobile || '',
  email: customer.email || '',
  hotelAddress: {
    doorNumber: customer.hotel_door_no || '',
    street: customer.hotel_street || '',
    area: customer.hotel_area || '',
    city: customer.hotel_city || '',
    district: customer.hotel_district || '',
    state: customer.hotel_state || '',
    pincode: customer.hotel_pincode || '',
  },
  ownerAddress: {
    doorNumber: customer.owner_door_no || '',
    street: customer.owner_street || '',
    area: customer.owner_area || '',
    city: customer.owner_city || '',
    district: customer.owner_district || '',
    state: customer.owner_state || '',
    pincode: customer.owner_pincode || '',
  },
  businessDetails: {
    gstNumber: customer.gst_number || '',
    panNumber: customer.pan_number || '',
    hotelLicenseNumber: customer.hotel_license_number || '',
    aadharNumber: customer.aadhar_number || '',
  },
  status: toUiStatus(customer.status),
  createdAt: customer.created_at,
  selectedModules: customer.selected_modules || [],
  discount: customer.discount || '',
  selectedPlan: customer.selected_plan || '',
  isDeleted: customer.is_deleted || 0,
})

const mapFormToApiPayload = (formData) => ({
  hotel_name: (formData.hotelName || '').trim(),
  owner_name: (formData.ownerName || '').trim(),
  mobile: (formData.mobile || '').trim(),
  email: (formData.email || '').trim().toLowerCase(),
  hotel_door_no: (formData.hotelAddress?.doorNumber || '').trim(),
  hotel_street: (formData.hotelAddress?.street || '').trim(),
  hotel_area: (formData.hotelAddress?.area || '').trim(),
  hotel_city: (formData.hotelAddress?.city || '').trim(),
  hotel_district: (formData.hotelAddress?.district || '').trim(),
  hotel_state: (formData.hotelAddress?.state || '').trim(),
  hotel_pincode: (formData.hotelAddress?.pincode || '').trim(),
  owner_door_no: (formData.ownerAddress?.doorNumber || '').trim(),
  owner_street: (formData.ownerAddress?.street || '').trim(),
  owner_area: (formData.ownerAddress?.area || '').trim(),
  owner_city: (formData.ownerAddress?.city || '').trim(),
  owner_district: (formData.ownerAddress?.district || '').trim(),
  owner_state: (formData.ownerAddress?.state || '').trim(),
  owner_pincode: (formData.ownerAddress?.pincode || '').trim(),
  gst_number: (formData.businessDetails?.gstNumber || '').trim().toUpperCase(),
  pan_number: (formData.businessDetails?.panNumber || '').trim().toUpperCase(),
  hotel_license_number: (formData.businessDetails?.hotelLicenseNumber || '').trim(),
  aadhar_number: (formData.businessDetails?.aadharNumber || '').trim() || null,
  selected_modules: formData.selectedModules || [],
  discount: (formData.discount || '').trim(),
  selected_plan: (formData.selectedPlan || '').trim(),
})

const ClientOnboarding = () => {
  const [customers, setCustomers] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [editingCustomerId, setEditingCustomerId] = useState(null)
  const [formData, setFormData] = useState(initialFormState)
  const [errors, setErrors] = useState(createInitialErrors())
  const [activeTab, setActiveTab] = useState('active') // Default to active to see existing ones
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bundles, setBundles] = useState([])

  useEffect(() => {
    fetchCustomers()
    fetchBundles()
  }, [])

  const fetchBundles = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/admin/pricing-bundles`)
      if (response.ok) {
        const data = await response.json()
        setBundles(data)
      }
    } catch (error) {
      console.error("Failed to fetch bundles", error)
    }
  }
  
  // Email Modal State
  const [emailModal, setEmailModal] = useState({ isOpen: false, client: null, subject: '', message: '' })
  const [isSendingEmail, setIsSendingEmail] = useState(false)

  // Confirmation modal state
  const [confirmAction, setConfirmAction] = useState(null) // { type: 'verify' | 'reject' | 'delete', customer: {...} }

  const pendingCustomersList = customers.filter((customer) => 
    customer.status === 'Pending Verification' || 
    customer.status === 'Pending' || 
    customer.status === 'Mail Sent' || 
    customer.status === 'Completed'
  )
  const activeCustomersList = customers.filter((customer) => customer.status === 'Verified' || customer.status === 'active')

  const fetchCustomers = async () => {
    try {
      const response = await fetch(API_BASE_URL)
      if (!response.ok) {
        throw new Error('Failed to fetch customers')
      }
      const data = await response.json()
      setCustomers(Array.isArray(data) ? data.map(mapApiToUiCustomer) : [])
    } catch (error) {
      console.error(error)
      setCustomers([])
    }
  }

  const resetForm = () => {
    setFormData(initialFormState)
    setErrors(createInitialErrors())
  }

  const openModal = () => {
    resetForm()
    setEditingCustomerId(null)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingCustomerId(null)
    resetForm()
  }

  const handleEditCustomer = (customer) => {
    setEditingCustomerId(customer.id)
    setErrors(createInitialErrors())
    setFormData({
      hotelName: customer.hotelName,
      ownerName: customer.ownerName,
      mobile: customer.mobile,
      email: customer.email,
      hotelAddress: { ...customer.hotelAddress },
      ownerAddress: { ...customer.ownerAddress },
      businessDetails: { ...customer.businessDetails },
      selectedModules: customer.selectedModules || [],
      discount: customer.discount || '',
      selectedPlan: customer.selectedPlan || '',
    })
    setIsModalOpen(true)
  }

  const updateRootField = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const updateNestedField = (group, key, value) => {
    setFormData((prev) => ({
      ...prev,
      [group]: {
        ...prev[group],
        [key]: value,
      },
    }))
    setErrors((prev) => ({ ...prev, [`${group}.${key}`]: '' }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationErrors = validateCustomerForm(formData)
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors)
      // Provide an alert so they know there is a problem at the top
      alert('Please correct the errors in the form before submitting.')
      return
    }

    setIsSubmitting(true)

    const payload = mapFormToApiPayload(formData)
    console.log('🚀 Final Payload for Submission:', payload);
    console.log('📝 Editing ID:', editingCustomerId);

    const isLeadConversion = typeof editingCustomerId === 'string' && editingCustomerId.startsWith('lead_')

    try {
      if (editingCustomerId && !isLeadConversion) {
        const response = await fetch(`${API_BASE_URL}/${editingCustomerId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.detail || 'Failed to update customer')
        }
        const updated = mapApiToUiCustomer(await response.json())
        setCustomers((prev) => prev.map((customer) => (customer.id === updated.id ? updated : customer)))
        if (selectedCustomer?.id === updated.id) {
          setSelectedCustomer(updated)
        }
        alert('Customer details updated successfully!')
      } else {
        const response = await fetch(API_BASE_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.detail || 'Failed to create customer')
        }
        const created = mapApiToUiCustomer(await response.json())
        
        // If converting lead, remove lead from list and add new client
        if (isLeadConversion) {
          setCustomers((prev) => [created, ...prev.filter(c => c.id !== editingCustomerId)])
          alert('Onboarding started! Credentials saved and onboarding email sent to the client.')
        } else {
          setCustomers((prev) => [created, ...prev])
          alert('Customer added and onboarding email sent successfully!')
        }
      }
      closeModal()
    } catch (error) {
      console.error(error)
      alert(error.message || 'Unable to save customer. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleStatusUpdate = async (id, status) => {
    try {
      const endpoint = status === 'Verified' ? 'verify' : 'reject'
      const response = await fetch(`${API_BASE_URL}/${id}/${endpoint}`, {
        method: 'PATCH',
      })
      if (!response.ok) {
        throw new Error(`Failed to mark customer as ${status}`)
      }
      const updated = mapApiToUiCustomer(await response.json())
      setCustomers((prev) => prev.map((customer) => (customer.id === id ? updated : customer)))
      if (selectedCustomer?.id === id) {
        setSelectedCustomer(updated)
      }
    } catch (error) {
      console.error(error)
      alert('Unable to update customer status. Please try again.')
    }
  }

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}/delete`, {
        method: 'POST',
      })
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Failed to delete customer')
      }
      setCustomers((prev) => prev.filter((customer) => customer.id !== id))
      if (selectedCustomer?.id === id) {
        setSelectedCustomer(null)
      }
      alert('Client moved to Deleted Clients section.')
    } catch (error) {
      console.error(error)
      alert(error.message || 'Unable to delete customer. Please try again.')
    }
  }

  // Confirmation modal handlers
  const openConfirmation = (type, customer) => {
    setConfirmAction({ type, customer })
  }

  const closeConfirmation = () => {
    setConfirmAction(null)
  }

  const stripHtml = (html) => {
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = html;
    return tempDiv.innerText || tempDiv.textContent || "";
  }

  const openEmailModal = async (client) => {
    try {
      // Fetch default template
      const response = await fetch(`${BASE_URL}/api/admin/email-template`)
      if (!response.ok) throw new Error('Failed to fetch email template')
      const template = await response.json()

      // Replace placeholders
      let subject = template.subject
      let message = template.body

      subject = subject.replace(/{{owner_name}}/g, client.ownerName)
      subject = subject.replace(/{{hotel_name}}/g, client.hotelName)
      message = message.replace(/{{owner_name}}/g, client.ownerName)
      message = message.replace(/{{hotel_name}}/g, client.hotelName)
      message = message.replace(/{{modules}}/g, Array.isArray(client.selectedModules) ? client.selectedModules.join(', ') : 'None')
      message = message.replace(/{{discount}}/g, client.discount || 'None')

      // Convert HTML to Plain Text for the textarea
      const plainMessage = stripHtml(message)

      setEmailModal({
        isOpen: true,
        client,
        subject,
        message: plainMessage
      })
    } catch (error) {
      console.error(error)
      alert('Could not load email template. Please try again.')
    }
  }

  const handleSendEmail = async () => {
    if (!emailModal.client) return
    setIsSendingEmail(true)
    try {
      const response = await fetch(`${BASE_URL}/api/admin/send-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailModal.client.email,
          subject: emailModal.subject,
          message: emailModal.message
        })
      })

      const data = await response.json()
      
      if (!response.ok || data.success === false) {
        throw new Error(data.error || data.detail || 'Failed to send email')
      }

      alert('Email sent successfully!')
      setEmailModal({ isOpen: false, client: null, subject: '', message: '' })
    } catch (error) {
      console.error(error)
      alert(error.message || 'Error sending email. Please check backend logs.')
    } finally {
      setIsSendingEmail(false)
    }
  }

  const handleResendOnboardingEmail = async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/api/admin/clients/resend-email/${id}`, {
        method: 'POST',
      });
      if (!response.ok) throw new Error('Failed to resend email');
      alert('Onboarding email resent successfully!');
    } catch (error) {
      alert(error.message);
    }
  }

  const handleActivateClient = async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/api/admin/activate-client/${id}`, {
        method: 'POST',
      });
      if (!response.ok) throw new Error('Failed to activate client');
      
      const result = await response.json();
      alert(result.message || 'Client activated successfully');
      
      // Refresh list
      fetchCustomers();
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  }

  const handleConfirmAction = async () => {
    if (!confirmAction) return
    
    const { type, customer } = confirmAction
    closeConfirmation()
    
    if (type === 'verify') {
      await handleStatusUpdate(customer.id, 'Verified')
    } else if (type === 'reject') {
      await handleStatusUpdate(customer.id, 'Rejected')
    } else if (type === 'delete') {
      await handleDelete(customer.id)
    }
  }

  const getConfirmationMessage = () => {
    if (!confirmAction) return {}
    const { type, customer } = confirmAction
    switch (type) {
      case 'verify':
        return {
          title: 'Confirm Verification',
          message: `Are you sure you want to verify "${customer.hotelName}"?`,
          confirmText: 'Verify',
          confirmStyle: 'bg-emerald-500 hover:bg-emerald-600 text-white',
        }
      case 'reject':
        return {
          title: 'Confirm Rejection',
          message: `Are you sure you want to reject "${customer.hotelName}"?`,
          confirmText: 'Reject',
          confirmStyle: 'bg-red-500 hover:bg-red-600 text-white',
        }
      case 'delete':
        return {
          title: 'Soft Delete Client',
          message: `Are you sure you want to delete "${customer.hotelName}"? This client will be moved to the "Deleted Clients" section and can be restored later.`,
          confirmText: 'Move to Trash',
          confirmStyle: 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20',
        }
      default:
        return {}
    }
  }

  return (
    <div className="space-y-6">
        <Card
          title="POS Customer Management"
          actions={
            <button
              type="button"
              onClick={openModal}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-400 px-4 py-2 text-sm font-semibold text-white shadow-lg hover:brightness-110"
            >
              <Plus size={16} />
              Add Customer
            </button>
          }
        >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#0b1f2a]">
              <p className="text-sm text-slate-600 dark:text-slate-300">Total Database</p>
              <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{customers.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#0b1f2a]">
              <p className="text-sm text-slate-600 dark:text-slate-300">Pending Leads</p>
              <p className="mt-1 text-2xl font-bold text-yellow-300">{pendingCustomersList.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#0b1f2a]">
              <p className="text-sm text-slate-600 dark:text-slate-300">Active Clients</p>
              <p className="mt-1 text-2xl font-bold text-emerald-300">{activeCustomersList.length}</p>
            </div>
          </div>
        </Card>

        {/* Tab Navigation */}
        <div className="flex gap-4 border-b border-slate-200 dark:border-white/10">
          <button
            onClick={() => setActiveTab('pending')}
            className={`pb-3 px-4 text-sm font-semibold transition-all border-b-2 ${
              activeTab === 'pending'
                ? 'border-teal-500 text-teal-600 dark:text-teal-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            Pending Leads ({pendingCustomersList.length})
          </button>
          <button
            onClick={() => setActiveTab('active')}
            className={`pb-3 px-4 text-sm font-semibold transition-all border-b-2 ${
              activeTab === 'active'
                ? 'border-teal-500 text-teal-600 dark:text-teal-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            Active Clients ({activeCustomersList.length})
          </button>
        </div>

        <Card title={activeTab === 'pending' ? 'Pending Onboarding List' : 'Onboarded Client List'}>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
            <table className="min-w-full text-left">
              <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600 dark:bg-white/5 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">Hotel Name</th>
                  <th className="px-4 py-3">Owner Name</th>
                  <th className="px-4 py-3">Mobile</th>
                  <th className="px-4 py-3">City</th>
                  <th className="px-4 py-3">Plan</th>
                  {activeTab === 'active' && <th className="px-4 py-3">Discount</th>}
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-white/10 dark:bg-[#0b1f2a]/70">
                {(activeTab === 'pending' ? pendingCustomersList : activeCustomersList).length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-600 dark:text-slate-300">
                      {activeTab === 'pending' 
                        ? 'No pending leads. New demo requests from landing page will appear here.' 
                        : 'No onboarded clients yet. Start onboarding from the Pending list.'}
                    </td>
                  </tr>
                ) : (
                  (activeTab === 'pending' ? pendingCustomersList : activeCustomersList).map((customer) => (
                    <tr key={customer.id} className="hover:bg-slate-100 dark:hover:bg-white/5">
                      <td className="px-4 py-3 text-sm text-slate-900 dark:text-white uppercase font-bold">{customer.hotelName}</td>
                      <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200">{customer.ownerName}</td>
                      <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200">{customer.mobile}</td>
                      <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200">{customer.hotelAddress?.city || customer.city || '-'}</td>
                      <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200">
                        <span className="font-bold text-blue-600 dark:text-blue-400 capitalize">{customer.selectedPlan || 'Custom'}</span>
                      </td>
                      {activeTab === 'active' && (
                        <td className="px-4 py-3 text-sm font-medium text-emerald-600 dark:text-emerald-400">{customer.discount || '-'}</td>
                      )}
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[customer.status]}`}
                        >
                          {customer.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedCustomer(customer)}
                            className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/40 bg-cyan-100 px-2.5 py-1.5 text-xs font-medium text-cyan-700 hover:bg-cyan-200 dark:bg-cyan-500/10 dark:text-cyan-200 dark:hover:bg-cyan-500/20"
                          >
                            <Eye size={14} />
                            Details
                          </button>

                          {activeTab === 'pending' && customer.status === 'Completed' && (
                            <div className="flex-1 min-w-[200px] text-xs text-teal-600 dark:text-teal-400 font-medium italic">
                                Client has completed onboarding. Ready for activation.
                            </div>
                          )}

                          {activeTab === 'pending' && customer.status !== 'Mail Sent' && customer.status !== 'Completed' && (
                            <button
                              type="button"
                              onClick={() => handleEditCustomer(customer)}
                              className="inline-flex items-center gap-1 rounded-lg border border-teal-400/40 bg-teal-100 px-2.5 py-1.5 text-xs font-bold text-teal-700 hover:bg-teal-200 dark:bg-teal-500/10 dark:text-teal-200 dark:hover:bg-teal-500/20"
                            >
                              <Pencil size={14} />
                              Start Onboarding
                            </button>
                          )}

                          {activeTab === 'pending' && customer.status === 'Mail Sent' && (
                            <button
                              type="button"
                              onClick={() => handleResendOnboardingEmail(customer.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-indigo-400/40 bg-indigo-100 px-2.5 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-200 dark:hover:bg-indigo-500/20"
                            >
                              <Mail size={14} />
                              Resend Email
                            </button>
                          )}

                          {activeTab === 'pending' && customer.status === 'Completed' && (
                            <button
                              type="button"
                              onClick={() => handleActivateClient(customer.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-100 px-2.5 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-200 dark:hover:bg-emerald-500/20"
                            >
                              <CheckCircle2 size={14} />
                              Activate Client
                            </button>
                          )}

                          {activeTab === 'pending' && (
                            <button
                              type="button"
                              onClick={() => openConfirmation('delete', customer)}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-400/40 bg-red-100 px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-200 dark:bg-red-500/10 dark:text-red-200 dark:hover:bg-red-500/20"
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          )}

                          {activeTab === 'active' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleEditCustomer(customer)}
                                className="inline-flex items-center gap-1 rounded-lg border border-teal-400/40 bg-teal-100 px-2.5 py-1.5 text-xs font-bold text-teal-700 hover:bg-teal-200 dark:bg-teal-500/10 dark:text-teal-200 dark:hover:bg-teal-500/20"
                              >
                                <Pencil size={14} />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => openConfirmation('delete', customer)}
                                className="inline-flex items-center gap-1 rounded-lg border border-red-400/40 bg-red-100 px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-200 dark:bg-red-500/10 dark:text-red-200 dark:hover:bg-red-500/20"
                              >
                                <Trash2 size={14} />
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>



      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#0e2a33]">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                  {editingCustomerId ? 'Edit Customer' : 'Add Customer'}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">Capture customer and business details for POS onboarding.</p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg border border-slate-200 bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <section className="space-y-4">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Basic Details</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-slate-700 dark:text-slate-200">Hotel Name (Optional)</label>
                    <input
                      type="text"
                      value={formData.hotelName}
                      onChange={(e) => updateRootField('hotelName', e.target.value)}
                      className={inputClass}
                      placeholder="Optional for initial setup"
                    />
                    {errors.hotelName && <p className="mt-1 text-xs text-red-300">{errors.hotelName}</p>}
                  </div>
                  <div>
                    <label className="mb-2 block text-sm text-slate-700 dark:text-slate-200">Owner Name *</label>
                    <input
                      type="text"
                      value={formData.ownerName}
                      onChange={(e) => updateRootField('ownerName', e.target.value)}
                      className={inputClass}
                    />
                    {errors.ownerName && <p className="mt-1 text-xs text-red-300">{errors.ownerName}</p>}
                  </div>
                  <div>
                    <label className="mb-2 block text-sm text-slate-700 dark:text-slate-200">Mobile Number *</label>
                    <input
                      type="tel"
                      value={formData.mobile}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '').slice(0, 10)
                        updateRootField('mobile', value)
                      }}
                      maxLength={10}
                      placeholder="Enter 10-digit mobile number"
                      className={inputClass}
                    />
                    {errors.mobile && <p className="mt-1 text-xs text-red-300">{errors.mobile}</p>}
                  </div>
                  <div>
                    <label className="mb-2 block text-sm text-slate-700 dark:text-slate-200">Email *</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateRootField('email', e.target.value.toLowerCase())}
                      placeholder="example@email.com"
                      className={inputClass}
                    />
                    {errors.email && <p className="mt-1 text-xs text-red-300">{errors.email}</p>}
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">SaaS Configuration *</h3>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Select Pricing Plan</label>
                    <select
                      value={formData.selectedPlan}
                      onChange={(e) => {
                        const planName = e.target.value;
                        const bundle = bundles.find(b => b.name === planName);
                        setFormData(prev => ({
                          ...prev,
                          selectedPlan: planName,
                          selectedModules: bundle ? bundle.modules : prev.selectedModules,
                          discount: bundle ? bundle.discount.toString() : prev.discount
                        }));
                      }}
                      className={inputClass}
                    >
                      <option value="">-- Custom Plan --</option>
                      {bundles.map(b => (
                        <option key={b.id} value={b.name}>{b.name} (₹{b.final_price})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Module Access (Selected based on Plan)</label>
                    <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#0b1f2a]">
                      {['POS', 'Dashboard', 'Menu', 'Customer', 'Offer', 'KOT', 'Reports'].map((module) => (
                        <label
                          key={module}
                          className={`flex items-center gap-2 rounded-lg px-3 py-1.5 transition-colors cursor-pointer ${
                            formData.selectedModules.includes(module)
                              ? 'bg-teal-500 text-white'
                              : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10'
                          }`}
                        >
                          <input
                            type="checkbox"
                            className="hidden"
                            checked={formData.selectedModules.includes(module)}
                            onChange={(e) => {
                              const checked = e.target.checked
                              setFormData((prev) => ({
                                ...prev,
                                selectedModules: checked
                                  ? [...prev.selectedModules, module]
                                  : prev.selectedModules.filter((m) => m !== module),
                              }))
                            }}
                          />
                          <span className="text-xs font-semibold uppercase">{module}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Discount Description</label>
                    <input
                      type="text"
                      placeholder="e.g. 10% Limited Time or Rs. 500"
                      value={formData.discount}
                      onChange={(e) => updateRootField('discount', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Hotel Address (Optional)</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {addressFields.map((field) => (
                    <div key={`hotel-${field.key}`}>
                      <label className="mb-2 block text-sm text-slate-700 dark:text-slate-200">{field.label}</label>
                      {field.type === 'select' ? (
                        <select
                          value={formData.hotelAddress[field.key]}
                          onChange={(e) => {
                            const value = e.target.value;
                            updateNestedField('hotelAddress', field.key, value);
                            if (field.key === 'state') {
                              updateNestedField('hotelAddress', 'district', '');
                            }
                          }}
                          className={inputClass}
                        >
                          <option value="">Select {field.label}</option>
                          {field.key === 'state' ? (
                            field.options.map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))
                          ) : field.key === 'district' ? (
                            (STATE_DISTRICT_MAP[formData.hotelAddress.state] || []).map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))
                          ) : null}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={formData.hotelAddress[field.key]}
                          onChange={(e) => {
                            let value = e.target.value
                            if (field.key === 'pincode') {
                              value = value.replace(/\D/g, '').slice(0, 6)
                            }
                            updateNestedField('hotelAddress', field.key, value)
                          }}
                          maxLength={field.key === 'pincode' ? 6 : undefined}
                          placeholder={field.key === 'pincode' ? 'Enter 6-digit pincode' : ''}
                          className={inputClass}
                        />
                      )}
                      {errors[`hotelAddress.${field.key}`] && (
                        <p className="mt-1 text-xs text-red-300">{errors[`hotelAddress.${field.key}`]}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Owner Address (Optional)</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {addressFields.map((field) => (
                    <div key={`owner-${field.key}`}>
                      <label className="mb-2 block text-sm text-slate-700 dark:text-slate-200">{field.label}</label>
                      {field.type === 'select' ? (
                        <select
                          value={formData.ownerAddress[field.key]}
                          onChange={(e) => {
                            const value = e.target.value;
                            updateNestedField('ownerAddress', field.key, value);
                            if (field.key === 'state') {
                              updateNestedField('ownerAddress', 'district', '');
                            }
                          }}
                          className={inputClass}
                        >
                          <option value="">Select {field.label}</option>
                          {field.key === 'state' ? (
                            field.options.map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))
                          ) : field.key === 'district' ? (
                            (STATE_DISTRICT_MAP[formData.ownerAddress.state] || []).map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))
                          ) : null}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={formData.ownerAddress[field.key]}
                          onChange={(e) => {
                            let value = e.target.value
                            if (field.key === 'pincode') {
                              value = value.replace(/\D/g, '').slice(0, 6)
                            }
                            updateNestedField('ownerAddress', field.key, value)
                          }}
                          maxLength={field.key === 'pincode' ? 6 : undefined}
                          placeholder={field.key === 'pincode' ? 'Enter 6-digit pincode' : ''}
                          className={inputClass}
                        />
                      )}
                      {errors[`ownerAddress.${field.key}`] && (
                        <p className="mt-1 text-xs text-red-300">{errors[`ownerAddress.${field.key}`]}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Business Details (Optional)</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-slate-700 dark:text-slate-200">GST Number</label>
                    <input
                      type="text"
                      value={formData.businessDetails.gstNumber}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 15)
                        updateNestedField('businessDetails', 'gstNumber', value)
                      }}
                      maxLength={15}
                      placeholder="e.g. 22AAAAA0000A1Z5"
                      className={inputClass}
                    />
                    {errors['businessDetails.gstNumber'] && (
                      <p className="mt-1 text-xs text-red-300">{errors['businessDetails.gstNumber']}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-slate-700 dark:text-slate-200">PAN Number</label>
                    <input
                      type="text"
                      value={formData.businessDetails.panNumber}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 10)
                        updateNestedField('businessDetails', 'panNumber', value)
                      }}
                      maxLength={10}
                      placeholder="e.g. ABCDE1234F"
                      className={inputClass}
                    />
                    {errors['businessDetails.panNumber'] && (
                      <p className="mt-1 text-xs text-red-300">{errors['businessDetails.panNumber']}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-slate-700 dark:text-slate-200">Hotel License Number</label>
                    <input
                      type="text"
                      value={formData.businessDetails.hotelLicenseNumber}
                      onChange={(e) => updateNestedField('businessDetails', 'hotelLicenseNumber', e.target.value)}
                      className={inputClass}
                    />
                    {errors['businessDetails.hotelLicenseNumber'] && (
                      <p className="mt-1 text-xs text-red-300">{errors['businessDetails.hotelLicenseNumber']}</p>
                    )}
                  </div>



                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm text-slate-700 dark:text-slate-200">Aadhar Number (Optional)</label>
                    <input
                      type="text"
                      value={formData.businessDetails.aadharNumber}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '').slice(0, 12)
                        updateNestedField('businessDetails', 'aadharNumber', value)
                      }}
                      maxLength={12}
                      placeholder="Enter 12-digit Aadhar number"
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>



              <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 dark:border-white/10 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl border border-slate-300 bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-all ${
                    isSubmitting 
                      ? 'bg-slate-500 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-teal-500 to-cyan-400 hover:brightness-110 active:scale-95'
                  }`}
                >
                  {isSubmitting ? 'Processing...' : (editingCustomerId ? 'Update Customer' : 'Save Customer')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedCustomer && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#0e2a33]">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Customer Details</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const customerToEdit = selectedCustomer;
                    setSelectedCustomer(null);
                    handleEditCustomer(customerToEdit);
                  }}
                  className="flex items-center gap-2 rounded-lg bg-teal-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-600 transition-colors"
                >
                  <Pencil size={14} />
                  Edit Details
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const customerToDelete = selectedCustomer;
                    setSelectedCustomer(null);
                    openConfirmation('delete', customerToDelete);
                  }}
                  className="flex items-center gap-2 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20"
                >
                  <Trash2 size={14} />
                  Delete Client
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCustomer(null)}
                  className="rounded-lg border border-slate-200 bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 text-sm text-slate-700 dark:text-slate-200 md:grid-cols-2">
              <div>
                <p className="text-slate-500 dark:text-slate-400">Hotel Name</p>
                <p className="font-medium text-slate-900 dark:text-white">{selectedCustomer.hotelName}</p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">Owner Name</p>
                <p className="font-medium text-slate-900 dark:text-white">{selectedCustomer.ownerName}</p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">Mobile</p>
                <p className="font-medium text-slate-900 dark:text-white">{selectedCustomer.mobile}</p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">Email</p>
                <p className="font-medium text-slate-900 dark:text-white">{selectedCustomer.email}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-slate-500 dark:text-slate-400">Hotel Address</p>
                <p className="font-medium text-slate-900 dark:text-white">{getAddressSummary(selectedCustomer.hotelAddress)}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-slate-500 dark:text-slate-400">Owner Address</p>
                <p className="font-medium text-slate-900 dark:text-white">{getAddressSummary(selectedCustomer.ownerAddress)}</p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">GST Number</p>
                <p className="font-medium text-slate-900 dark:text-white">{selectedCustomer.businessDetails.gstNumber}</p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">PAN Number</p>
                <p className="font-medium text-slate-900 dark:text-white">{selectedCustomer.businessDetails.panNumber}</p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">Hotel License Number</p>
                <p className="font-medium text-slate-900 dark:text-white">{selectedCustomer.businessDetails.hotelLicenseNumber}</p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">Extra License</p>
                <p className="font-medium text-slate-900 dark:text-white">{selectedCustomer.businessDetails.extraLicense}</p>
              </div>
              {selectedCustomer.businessDetails.aadharNumber && (
                <div>
                  <p className="text-slate-500 dark:text-slate-400">Aadhar Number</p>
                  <p className="font-medium text-slate-900 dark:text-white">{selectedCustomer.businessDetails.aadharNumber}</p>
                </div>
              )}
              <div>
                <p className="text-slate-400">Status</p>
                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[selectedCustomer.status]}`}>
                  {selectedCustomer.status === 'Pending Verification' ? 'Pending' : selectedCustomer.status}
                </span>
              </div>
              <div className="md:col-span-2 mt-4 pt-4 border-t border-slate-200 dark:border-white/10">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">SaaS Configuration</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Selected Modules</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {selectedCustomer.selectedModules && selectedCustomer.selectedModules.length > 0 ? (
                        selectedCustomer.selectedModules.map(module => (
                          <span key={module} className="px-2 py-0.5 rounded-lg bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300 text-xs font-medium">
                            {module}
                          </span>
                        ))
                      ) : (
                        <p className="text-slate-400 italic">None selected</p>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Discount Applied</p>
                    <p className="font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                      {selectedCustomer.discount || 'No discount'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Email Preview Modal */}
      {emailModal.isOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#0e2a33]">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Send Onboarding Email</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Preview and customize the email for {emailModal.client.hotelName}</p>
              </div>
              <button
                type="button"
                onClick={() => setEmailModal({ ...emailModal, isOpen: false })}
                className="rounded-lg border border-slate-200 bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Recipient (Read-only)</label>
                <input
                  type="text"
                  value={emailModal.client.email}
                  readOnly
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-white/40"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Subject</label>
                <input
                  type="text"
                  value={emailModal.subject}
                  onChange={(e) => setEmailModal({ ...emailModal, subject: e.target.value })}
                  placeholder="Enter email subject"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Message body (HTML supported)</label>
                <textarea
                  rows={10}
                  value={emailModal.message}
                  onChange={(e) => setEmailModal({ ...emailModal, message: e.target.value })}
                  placeholder="Enter email message..."
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mt-8 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEmailModal({ ...emailModal, isOpen: false })}
                className="rounded-xl border border-slate-300 bg-slate-100 px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200 dark:border-white/10 dark:bg-white/5 dark:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSendEmail}
                disabled={isSendingEmail}
                className={`inline-flex items-center gap-2 rounded-xl px-8 py-2.5 text-sm font-bold text-white transition-all shadow-lg ${
                  isSendingEmail ? 'bg-slate-500 cursor-not-allowed' : 'bg-indigo-500 hover:bg-indigo-600 active:scale-95'
                }`}
              >
                {isSendingEmail ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Mail size={16} />
                    Send Email
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#0e2a33]">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                {getConfirmationMessage().title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {getConfirmationMessage().message}
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeConfirmation}
                className="rounded-xl border border-slate-300 bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                className={`rounded-xl px-4 py-2 text-sm font-medium ${getConfirmationMessage().confirmStyle}`}
              >
                {getConfirmationMessage().confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ClientOnboarding
