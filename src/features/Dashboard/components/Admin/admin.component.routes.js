
import AdminDashboardScreen from "./AdminDashboardScreen.svelte";
import TenantManager from "../../../TenantManagement/components/TenantManager.svelte";
import TerritoryManager from "../../../TerritoryManagement/components/TerritoryManager.svelte";
import UserManager from "../../../UserManagement/components/UserManager.svelte";
import SupplierManager from "../../../SupplierManagement/components/SupplierManager.svelte";
import ProductCategoryManager from "../../../ProductCategoryManagement/components/ProductCategoryManager.svelte";
import ProductManager from "../../../ProductManagement/components/ProductManager.svelte";
import DistributorInvoiceManager from "../../../InvoiceManagement/components/DistributorInvoiceManager.svelte";
import DistributorReturnManager from "../../../ReturnManagement/components/DistributorReturnManager.svelte";
import InventoryManager from "../../../InventoryManagement/components/InventoryManager.svelte";
import OpeningStockForm from "../../../InventoryManagement/components/OpeningStockForm.svelte";
import StockAdjustmentManager from "../../../InventoryManagement/components/StockAdjustmentManager.svelte";
import SalesTargetManager from "../../../SalesTargetManagement/components/SalesTargetManager.svelte";
import RoutesAssignmentManager from "../../../DSERoutesAssignment/components/RoutesAssignmentManager.svelte";
import OrderManager from "../../../OutletOrderManagement/components/OrderManager.svelte";
import WholesaleOrderManager from "../../../OutletOrderManagement/components/WholesaleOrderManager.svelte";
import AttendanceManager from "../../../AttendanceManagement/components/AttendanceManager.svelte";
import StlRoutesAssignmentManager from "../../../STLRoutesAssignment/components/STLRoutesAssignmentManager.svelte";
import OutletManager from "../../../OutletManagement/components/OutletManager.svelte";
import WholesaleOutletManager from "../../../OutletManagement/components/WholesaleOutletManager.svelte";
import SCAReportManager from "../../../SalesCallageAttendanceReportManagement/components/SCAReportManager.svelte";
import WholesaleSCAReportManager from "../../../SalesCallageAttendanceReportManagement/components/WholesaleSCAReportManager.svelte";
import JourneyManager from "../../../JourneyPlanner/components/JourneyManager.svelte";
import OutletVisitReportManager from "../../../OutletVisitReportManagement/components/OutletVisitReportManager.svelte";
import WholesaleOutletVisitReportManager from "../../../OutletVisitReportManagement/components/WholesaleOutletVisitReportManager.svelte";
import OutletMapDynamic from "../../../OutletMapping/components/OutletMapDynamic.svelte";

import PaymentCollectionManager from "../../../PaymentCollectionManagement/components/PaymentCollectionManager.svelte";
import LeaveManager from "../../../LeaveManagement/components/LeaveManager.svelte";
import CampaignManager from "../../../CampaignManagement/components/CampaignManager.svelte";
import PersonnelMapWrapper from "../../../PersonnelTracking/components/PersonnelMapWrapper.svelte";
import WholesaleSalesTargetManager from "../../../SalesTargetManagement/components/WholesaleSalesTargetManager.svelte";
import BackupManager from "../../../BackupManagement/components/BackupManager.svelte";
import PrimaryOrderManager from "../../../PrimaryOrderManagement/components/PrimaryOrderManager.svelte";

const superadminRoutes = {
    "/": AdminDashboardScreen,
    '/settings/dse-route-assignments': RoutesAssignmentManager,
    '/settings/stl-route-assignments': StlRoutesAssignmentManager,
    "/purchase-sales/invoices/distributor": DistributorInvoiceManager,
    "/purchase-sales/returns/distributor": DistributorReturnManager,
    '/inventory/stock-management/view': InventoryManager,
    '/inventory/stock-management/opening': OpeningStockForm,
    '/inventory/stock-management/adjustment': StockAdjustmentManager,
    "/settings/user": UserManager,
    "/settings/tenant": TenantManager,
    "/settings/territory": TerritoryManager,
    "/settings/journey-planner": JourneyManager,
    "/settings/product-category": ProductCategoryManager,
    "/settings/product": ProductManager,
    "/settings/supplier": SupplierManager,
    "/settings/sales-target": SalesTargetManager,
    "/settings/sales-target-wholesale": WholesaleSalesTargetManager,
    '/settings/payment/collection': PaymentCollectionManager,
    "/settings/system": AdminDashboardScreen,
    '/settings/outlet-management': OutletManager,
    '/settings/outlet-management-wholesale': WholesaleOutletManager,
    "/settings/gtm": AdminDashboardScreen,
    "/purchase-sales/orders/retailer": OrderManager,
    "/purchase-sales/orders/retailer-wholesale": WholesaleOrderManager,
    '/purchase-sales/orders/primary-order': PrimaryOrderManager,
    '/salesforce/team-management/attendance-tracker': AttendanceManager,
    '/salesforce/team-management/leave-management': LeaveManager,
    '/salesforce/performance/sales-callage-attendance-tracker': SCAReportManager,
    '/salesforce/performance/sales-callage-attendance-tracker-wholesale': WholesaleSCAReportManager,
    '/salesforce/performance/outlet-visit-report': OutletVisitReportManager,
    '/salesforce/performance/outlet-visit-report-wholesale': WholesaleOutletVisitReportManager,
    '/salesforce/mapping/personnel-tracking': PersonnelMapWrapper,
    '/salesforce/mapping/outlet-map': OutletMapDynamic,
    '/salesforce/marketing/campaign': CampaignManager,
    '/settings/backup-restore/backup': BackupManager
}

export default superadminRoutes;
