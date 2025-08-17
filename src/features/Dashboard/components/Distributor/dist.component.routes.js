import DistributorDashbordScreen from "./DistributorDashbordScreen.svelte";


import DistributorInvoiceManager from "../../../InvoiceManagement/components/DistributorInvoiceManager.svelte";
import DistributorReturnManager from "../../../ReturnManagement/components/DistributorReturnManager.svelte";
import InventoryManager from "../../../InventoryManagement/components/InventoryManager.svelte";
import OrderManager from "../../../OutletOrderManagement/components/OrderManager.svelte";
import AttendanceManager from "../../../AttendanceManagement/components/AttendanceManager.svelte";
import OutletManager from "../../../OutletManagement/components/OutletManager.svelte";
import SCAReportManager from "../../../SalesCallageAttendanceReportManagement/components/SCAReportManager.svelte";


const distRoutes = {
    "/": DistributorDashbordScreen,
    "/purchase-sales/invoices/distributor": DistributorInvoiceManager,
    "/purchase-sales/returns/distributor": DistributorReturnManager,
    '/inventory/stock-management/view': InventoryManager,
    '/settings/outlet-management': OutletManager,
    "/purchase-sales/orders/retailer": OrderManager,
    '/salesforce/team-management/attendance-tracker': AttendanceManager,
    '/salesforce/performance/sales-callage-attendance-tracker': SCAReportManager,
}

export default distRoutes;